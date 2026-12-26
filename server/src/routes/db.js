'use strict';

const crypto = require('crypto');
const express = require('express');
const { admin, getDb } = require('../firebaseAdmin');
const { requireAuth, invalidateUserCache } = require('../middleware/auth');
const { normalizeDbPath, canReadPath, canWritePath } = require('../authz');

const router = express.Router();
const SERVER_TS_SENTINEL = '__TDL_SERVER_TIMESTAMP__';

router.use(requireAuth);

function replaceServerTimestamps(value) {
  if (value === SERVER_TS_SENTINEL) {
    return admin.database.ServerValue.TIMESTAMP;
  }
  if (value && typeof value === 'object' && value['.sv'] === 'timestamp') {
    return admin.database.ServerValue.TIMESTAMP;
  }
  if (Array.isArray(value)) {
    return value.map(replaceServerTimestamps);
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = replaceServerTimestamps(v);
    }
    return out;
  }
  return value;
}

function serializeSnapshot(snap) {
  const entries = [];
  snap.forEach((child) => {
    entries.push([child.key, child.val()]);
  });
  return {
    exists: snap.exists(),
    val: snap.val(),
    entries
  };
}

function canonicalStringify(value) {
  if (value === undefined || value === null) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`)
    .join(',')}}`;
}

function stableHash(value) {
  return crypto.createHash('sha256').update(canonicalStringify(value)).digest('hex');
}

function applyQueryModifiers(baseRef, querySpec) {
  if (!querySpec || typeof querySpec !== 'object') return baseRef;
  let ref = baseRef;
  if (typeof querySpec.orderByChild === 'string' && querySpec.orderByChild) {
    ref = ref.orderByChild(querySpec.orderByChild);
  } else if (querySpec.orderByKey) {
    ref = ref.orderByKey();
  } else if (querySpec.orderByValue) {
    ref = ref.orderByValue();
  }

  if (querySpec.startAt !== undefined) ref = ref.startAt(querySpec.startAt);
  if (querySpec.endAt !== undefined) ref = ref.endAt(querySpec.endAt);
  if (querySpec.equalTo !== undefined) ref = ref.equalTo(querySpec.equalTo);
  if (Number.isInteger(querySpec.limitToLast) && querySpec.limitToLast > 0) {
    ref = ref.limitToLast(Math.min(querySpec.limitToLast, 5000));
  }
  if (Number.isInteger(querySpec.limitToFirst) && querySpec.limitToFirst > 0) {
    ref = ref.limitToFirst(Math.min(querySpec.limitToFirst, 5000));
  }
  return ref;
}

function sanitizeTaskEditLog(session, rawPayload) {
  const allowedActions = new Set([
    'created',
    'updated',
    'status_changed',
    'deleted',
    'bulk_deleted',
    'duplicated',
    'imported',
    'reordered'
  ]);
  const action = String(rawPayload?.action || '');
  if (!allowedActions.has(action)) {
    const err = new Error('Hành động nhật ký chỉnh sửa không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }
  return {
    actorId: String(session.key).slice(0, 128),
    actorName: String(session.name || 'Tài khoản không tên').slice(0, 120),
    actorRole: String(session.role || 'member').slice(0, 40),
    action,
    taskId: String(rawPayload?.taskId || '').slice(0, 128),
    taskContent: String(rawPayload?.taskContent || '').slice(0, 200),
    taskDate: String(rawPayload?.taskDate || '').slice(0, 40),
    details: String(rawPayload?.details || '').slice(0, 4000),
    timestamp: admin.database.ServerValue.TIMESTAMP
  };
}

function maybeInvalidateUsersCache(normPath) {
  if (normPath === 'users' || normPath.startsWith('users/')) {
    invalidateUserCache();
  }
}

router.post('/get', async (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.body?.path);
    if (!canReadPath(req.session, normPath)) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền đọc dữ liệu này.' });
    }
    const db = getDb();
    const targetRef = applyQueryModifiers(db.ref(normPath), req.body?.query);
    const snap = await targetRef.get();
    return res.json(serializeSnapshot(snap));
  } catch (error) {
    next(error);
  }
});

router.post('/set', async (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.body?.path);
    if (!canWritePath(req.session, normPath, 'set')) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền ghi dữ liệu này.' });
    }
    const db = getDb();
    const value = replaceServerTimestamps(req.body?.value);
    await db.ref(normPath).set(value);
    maybeInvalidateUsersCache(normPath);
    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

router.post('/update', async (req, res, next) => {
  try {
    const basePath = normalizeDbPath(req.body?.path);
    const updates = req.body?.updates;
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
      return res.status(400).json({ code: 'INVALID_PAYLOAD', error: 'Dữ liệu cập nhật không hợp lệ.' });
    }

    const sanitizedUpdates = {};
    for (const [relKey, rawVal] of Object.entries(updates)) {
      const fullPath = normalizeDbPath(basePath ? `${basePath}/${relKey}` : relKey);
      const op = rawVal === null ? 'remove' : 'update';
      if (!canWritePath(req.session, fullPath, op)) {
        return res.status(403).json({
          code: 'PERMISSION_DENIED',
          error: `Không có quyền cập nhật đường dẫn: ${fullPath}`
        });
      }
      sanitizedUpdates[relKey] = replaceServerTimestamps(rawVal);
      maybeInvalidateUsersCache(fullPath);
    }

    const db = getDb();
    const targetRef = basePath ? db.ref(basePath) : db.ref();
    await targetRef.update(sanitizedUpdates);
    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

router.post('/push', async (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.body?.path);
    if (!canWritePath(req.session, normPath, 'push')) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền thêm dữ liệu tại đường dẫn này.' });
    }
    const db = getDb();
    if (!req.body?.hasValue) {
      const key = db.ref(normPath).push().key;
      return res.json({ key });
    }
    const value =
      normPath === 'taskEditLogs'
        ? sanitizeTaskEditLog(req.session, req.body?.value)
        : replaceServerTimestamps(req.body?.value);
    const pushedRef = await db.ref(normPath).push(value);
    maybeInvalidateUsersCache(normPath);
    return res.json({ key: pushedRef.key });
  } catch (error) {
    next(error);
  }
});

router.post('/remove', async (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.body?.path);
    if (!canWritePath(req.session, normPath, 'remove')) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền xóa dữ liệu này.' });
    }
    const db = getDb();
    await db.ref(normPath).remove();
    maybeInvalidateUsersCache(normPath);
    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

router.post('/transaction-cas', async (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.body?.path);
    const deleted = Boolean(req.body?.deleted);
    if (!canWritePath(req.session, normPath, deleted ? 'remove' : 'set')) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền giao dịch trên dữ liệu này.' });
    }

    const expectedHash = String(req.body?.expectedHash || '');
    const nextValue = deleted ? null : replaceServerTimestamps(req.body?.nextValue);
    const db = getDb();
    const result = await db.ref(normPath).transaction(
      (current) => {
        if (stableHash(current) !== expectedHash) {
          return undefined;
        }
        return nextValue;
      },
      undefined,
      false
    );

    if (result.committed) {
      maybeInvalidateUsersCache(normPath);
    }

    return res.json({
      committed: result.committed,
      snapshot: serializeSnapshot(result.snapshot)
    });
  } catch (error) {
    next(error);
  }
});

router.get('/watch', (req, res, next) => {
  try {
    const normPath = normalizeDbPath(req.query?.path);
    if (!canReadPath(req.session, normPath)) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền theo dõi dữ liệu này.' });
    }

    const db = getDb();
    const targetRef = db.ref(normPath);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let closed = false;

    const sendEvent = (eventName, data) => {
      if (closed) return;
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const onValue = (snap) => {
      sendEvent('value', serializeSnapshot(snap));
    };

    const onError = (err) => {
      sendEvent('db_error', {
        code: err?.code || 'WATCH_ERROR',
        message: err?.message || 'Lỗi theo dõi dữ liệu.'
      });
    };

    targetRef.on('value', onValue, onError);

    const keepAliveTimer = setInterval(() => {
      if (!closed) res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      closed = true;
      clearInterval(keepAliveTimer);
      targetRef.off('value', onValue);
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

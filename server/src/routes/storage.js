'use strict';

const express = require('express');
const config = require('../config');
const { getBucket } = require('../firebaseAdmin');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function normalizeStoragePath(rawPath) {
  const cleaned = String(rawPath || '').replace(/^\/+/, '').trim();
  if (!cleaned || cleaned.includes('..') || /[\x00-\x1f\x7f]/.test(cleaned)) {
    const err = new Error('Đường dẫn tệp không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }
  return cleaned;
}

const uploadBodyParser = express.raw({
  type: () => true,
  limit: `${config.maxUploadMb}mb`
});

router.post('/upload', uploadBodyParser, async (req, res, next) => {
  try {
    const role = req.session?.role || 'member';
    if (!['admin', 'department', 'superadmin'].includes(role)) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền tải tệp lên.' });
    }

    const rawPath = req.headers['x-storage-path'];
    const storagePath = normalizeStoragePath(rawPath);
    const expectedPrefix = `storeMaintenanceEvidence/${req.session.key}/`;
    if (!storagePath.startsWith(expectedPrefix)) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Đường dẫn lưu tệp không hợp lệ.' });
    }

    const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!buffer.length) {
      return res.status(400).json({ code: 'EMPTY_FILE', error: 'Tệp tải lên rỗng.' });
    }

    const contentType = String(req.headers['x-file-content-type'] || req.headers['content-type'] || 'application/octet-stream')
      .split(';')[0]
      .trim();

    const bucket = getBucket();
    const file = bucket.file(storagePath);
    await file.save(buffer, {
      resumable: false,
      metadata: {
        contentType,
        metadata: {
          uploadedBy: String(req.session.key)
        }
      }
    });

    const downloadUrl = `/api/storage/file?path=${encodeURIComponent(storagePath)}`;
    return res.json({ path: storagePath, downloadUrl });
  } catch (error) {
    next(error);
  }
});

router.get('/file', async (req, res, next) => {
  try {
    const storagePath = normalizeStoragePath(req.query?.path);
    const role = req.session?.role || 'member';
    const isOwner = storagePath.startsWith(`storeMaintenanceEvidence/${req.session.key}/`);
    if (role !== 'superadmin' && !isOwner) {
      return res.status(403).json({ code: 'PERMISSION_DENIED', error: 'Không có quyền truy cập tệp này.' });
    }

    const bucket = getBucket();
    const file = bucket.file(storagePath);
    const [exists] = await file.exists();
    if (!exists) {
      return res.status(404).json({ code: 'NOT_FOUND', error: 'Không tìm thấy tệp.' });
    }

    const [metadata] = await file.getMetadata();
    res.setHeader('Content-Type', metadata?.contentType || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');

    file
      .createReadStream()
      .on('error', next)
      .pipe(res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

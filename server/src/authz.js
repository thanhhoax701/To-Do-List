'use strict';

const USER_OWNED_BRANCHES = new Set([
  'tasks',
  'nbDays',
  'nlDays',
  'tlDays',
  'storeMaintenanceSchedules',
  'nbItSchedules'
]);

const MEMBER_READ_BRANCHES = new Set(['tasks', 'nbDays', 'nlDays', 'tlDays']);

const SHARED_BRANCHES = new Set([
  'employees',
  'equipmentTransferLogs',
  'equipmentSupplyProposals',
  'taskExportTemplates'
]);

function normalizeDbPath(rawPath) {
  if (rawPath === undefined || rawPath === null) return '';
  const text = String(rawPath).trim();
  if (!text) return '';
  if (/[\x00-\x1f\x7f.#$\[\]]/.test(text)) {
    const err = new Error('Đường dẫn dữ liệu không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }
  const segments = text.split('/').filter(Boolean);
  if (segments.some((s) => s === '.' || s === '..')) {
    const err = new Error('Đường dẫn dữ liệu không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }
  return segments.join('/');
}

function isSubpathOrExact(normPath, prefix) {
  return normPath === prefix || normPath.startsWith(`${prefix}/`);
}

function canReadPath(session, normPath) {
  if (!session || !session.key) return false;
  const role = session.role || 'member';
  const segments = normPath ? normPath.split('/') : [];
  if (segments.length === 0) return false;
  const root = segments[0];

  if (role === 'superadmin') {
    if (root === 'adminAccess') {
      return Boolean(session.uid && segments[1] === session.uid && segments.length === 2);
    }
    return (
      USER_OWNED_BRANCHES.has(root) ||
      SHARED_BRANCHES.has(root) ||
      root === 'users' ||
      root === 'accessRequests' ||
      root === 'loginLogs' ||
      root === 'taskEditLogs'
    );
  }

  if (role === 'admin' || role === 'department') {
    if (USER_OWNED_BRANCHES.has(root)) {
      return segments[1] === session.key;
    }
    if (SHARED_BRANCHES.has(root)) {
      return true;
    }
    if (root === 'accessRequests') {
      return segments[1] === session.key;
    }
    return false;
  }

  if (role === 'member') {
    if (MEMBER_READ_BRANCHES.has(root)) {
      return segments[1] === session.key;
    }
    return false;
  }

  return false;
}

function canWritePath(session, normPath, op) {
  if (!session || !session.key) return false;
  const role = session.role || 'member';
  if (role === 'member') return false;

  const segments = normPath ? normPath.split('/') : [];
  if (segments.length === 0) return false;
  const root = segments[0];

  if (root === 'adminAccess') return false;

  if (root === 'loginLogs') {
    // Only superadmin can delete loginLogs; creation happens exclusively inside auth routes
    return role === 'superadmin' && op === 'remove' && segments.length === 2;
  }

  if (root === 'taskEditLogs') {
    if (op === 'push' && segments.length === 1) {
      return role === 'admin' || role === 'department' || role === 'superadmin';
    }
    if (op === 'remove' && segments.length === 2) {
      return role === 'superadmin';
    }
    return false;
  }

  if (role === 'superadmin') {
    if (USER_OWNED_BRANCHES.has(root)) {
      return segments[1] === session.key && segments.length >= 2;
    }
    if (SHARED_BRANCHES.has(root)) {
      if (root === 'taskExportTemplates') {
        return isSubpathOrExact(normPath, 'taskExportTemplates/task');
      }
      return true;
    }
    if (root === 'users') {
      return segments.length >= 2;
    }
    if (root === 'accessRequests') {
      return segments.length === 2;
    }
    return false;
  }

  if (role === 'admin' || role === 'department') {
    if (USER_OWNED_BRANCHES.has(root)) {
      return segments[1] === session.key && segments.length >= 2;
    }
    if (SHARED_BRANCHES.has(root)) {
      if (root === 'taskExportTemplates') {
        return isSubpathOrExact(normPath, 'taskExportTemplates/task');
      }
      return true;
    }
    if (root === 'accessRequests') {
      return segments[1] === session.key && segments.length === 2;
    }
    return false;
  }

  return false;
}

module.exports = {
  normalizeDbPath,
  canReadPath,
  canWritePath
};

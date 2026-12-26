'use strict';

const http = require('http');
const https = require('https');
const express = require('express');
const config = require('../config');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

let tokenCache = null;

function apiUrl(rawPath) {
  const base = config.recordingApiBaseUrl.replace(/\/+$/, '') + '/';
  return new URL(String(rawPath || '').replace(/^\/+/, ''), base);
}

function requestUrl(url, options = {}) {
  return new Promise((resolve, reject) => {
    const target = typeof url === 'string' ? new URL(url) : url;
    const transport = target.protocol === 'https:' ? https : http;
    const headers = { ...(options.headers || {}) };
    if (!headers['User-Agent']) headers['User-Agent'] = 'ToDoList-Recording/1.0';
    if (options.body) {
      headers['Content-Length'] = Buffer.byteLength(options.body);
    }
    const request = transport.request(
      target,
      {
        method: options.method || 'GET',
        headers,
        rejectUnauthorized: config.recordingTlsRejectUnauthorized
      },
      (response) => resolve(response)
    );
    request.on('error', (error) => {
      const networkError = new Error('Không thể kết nối API ghi âm từ máy chủ.');
      networkError.statusCode = 503;
      networkError.code = 'RECORDING_NETWORK_ERROR';
      networkError.cause = error;
      reject(networkError);
    });
    if (options.body) request.write(options.body);
    request.end();
  });
}

async function readJsonResponse(response) {
  const chunks = [];
  for await (const chunk of response) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error('API ghi âm trả về dữ liệu không hợp lệ.');
    error.statusCode = 502;
    error.code = 'RECORDING_BAD_RESPONSE';
    throw error;
  }
}

async function requestJson(url, options) {
  const response = await requestUrl(url, options);
  const data = await readJsonResponse(response);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    const error = new Error(String(data?.errmsg || data?.error || 'Không thể kết nối API ghi âm.'));
    error.statusCode = response.statusCode === 401 ? 502 : response.statusCode;
    error.code = 'RECORDING_UPSTREAM_ERROR';
    throw error;
  }
  return data;
}

async function getAccessToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30000) {
    return tokenCache.value;
  }
  if (!config.recordingUsername || !config.recordingPassword) {
    const error = new Error('Server chưa cấu hình tài khoản API ghi âm.');
    error.statusCode = 503;
    error.code = 'RECORDING_NOT_CONFIGURED';
    throw error;
  }

  const data = await requestJson(apiUrl('get_token'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: config.recordingUsername,
      password: config.recordingPassword
    })
  });
  if (data?.errcode !== 0 || !data?.access_token) {
    const error = new Error(String(data?.errmsg || 'Không thể lấy token API ghi âm.'));
    error.statusCode = 502;
    error.code = 'RECORDING_TOKEN_ERROR';
    throw error;
  }

  const expiresSeconds = Number(
    data?.access_token_expire_time || data?.access_token_expires || 0
  );
  tokenCache = {
    value: String(data.access_token),
    expiresAt: Date.now() + Math.max(60000, expiresSeconds * 1000 - 60000)
  };
  return tokenCache.value;
}

function parsePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  return digits.replace(/^0+/, '');
}

function parseInteger(value, name, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    const error = new Error(`${name} không hợp lệ.`);
    error.statusCode = 400;
    error.code = 'INVALID_RECORDING_QUERY';
    throw error;
  }
  return parsed;
}

async function requestWithToken(path, query) {
  let token = await getAccessToken();
  const buildUrl = () => {
    const url = apiUrl(path);
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
    url.searchParams.set('access_token', token);
    return url;
  };

  try {
    return await requestJson(buildUrl());
  } catch (error) {
    if (error?.statusCode !== 502) throw error;
    tokenCache = null;
    token = await getAccessToken();
    return requestJson(buildUrl());
  }
}

router.get('/search', async (req, res, next) => {
  try {
    const page = parseInteger(req.query.page || 1, 'Trang', { min: 1, max: 10000 });
    const pageSize = parseInteger(req.query.page_size || 100, 'Kích thước trang', {
      min: 1,
      max: 100
    });
    const startTime = parseInteger(req.query.start_time, 'Thời gian bắt đầu', { min: 0 });
    const endTime = parseInteger(req.query.end_time, 'Thời gian kết thúc', { min: 0 });
    if (startTime > endTime) {
      const error = new Error('Thời gian bắt đầu phải trước thời gian kết thúc.');
      error.statusCode = 400;
      error.code = 'INVALID_RECORDING_QUERY';
      throw error;
    }

    const caller = parsePhone(req.query.caller);
    const callee = parsePhone(req.query.callee);
    const data = await requestWithToken('recording/search', {
      page,
      page_size: pageSize,
      sort_by: 'id',
      order_by: 'desc',
      start_time: startTime,
      end_time: endTime,
      caller: caller || undefined,
      callee: callee || undefined
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get('/download', async (req, res, next) => {
  try {
    const id = parseInteger(req.query.id, 'ID ghi âm', { min: 1 });
    const meta = await requestWithToken('recording/download', { id });
    if (meta?.errcode !== 0 || !meta?.download_resource_url) {
      const error = new Error(String(meta?.errmsg || 'Không tìm thấy tệp ghi âm.'));
      error.statusCode = 404;
      error.code = 'RECORDING_NOT_FOUND';
      throw error;
    }

    const resourceUrl = new URL(meta.download_resource_url, apiUrl('').origin);
    if (resourceUrl.origin !== apiUrl('').origin) {
      const error = new Error('Địa chỉ tệp ghi âm không hợp lệ.');
      error.statusCode = 502;
      error.code = 'RECORDING_BAD_RESOURCE';
      throw error;
    }
    const upstream = await requestUrl(resourceUrl);
    if (upstream.statusCode < 200 || upstream.statusCode >= 300) {
      upstream.resume();
      const error = new Error('Không thể tải tệp ghi âm.');
      error.statusCode = 502;
      error.code = 'RECORDING_DOWNLOAD_ERROR';
      throw error;
    }

    const contentType = upstream.headers['content-type'] || 'audio/mpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    const disposition = req.query.disposition === 'attachment' ? 'attachment' : 'inline';
    res.setHeader('Content-Disposition', `${disposition}; filename="recording-${id}.mp3"`);
    upstream.on('error', next);
    upstream.pipe(res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { isFirebaseConfigured, getFirebaseInitError } = require('./firebaseAdmin');
const authRoutes = require('./routes/auth');
const dbRoutes = require('./routes/db');
const storageRoutes = require('./routes/storage');

function resolvePublicDir() {
  if (process.env.PUBLIC_DIR) {
    return path.resolve(process.env.PUBLIC_DIR);
  }
  const candidates = [
    path.resolve(process.cwd(), 'public'),
    path.resolve(__dirname, 'public'),
    path.resolve(__dirname, '../public'),
    path.resolve(process.cwd(), 'dist-server/public')
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return path.resolve(process.cwd(), 'public');
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use((req, res, next) => {
    const origin = String(req.headers.origin || '');
    let isLocalLiveServer = false;
    try {
      const parsed = new URL(origin);
      isLocalLiveServer =
        parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
        parsed.port === '5502';
    } catch {
      isLocalLiveServer = false;
    }

    if (isLocalLiveServer) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      if (req.method === 'OPTIONS') return res.sendStatus(204);
    }
    next();
  });

  app.use(
    helmet({
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'no-referrer' },
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com'],
          scriptSrcAttr: ["'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", 'data:'],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null
        }
      }
    })
  );

  // Block sensitive paths and source artifacts before any static serving
  app.use((req, res, next) => {
    let decodedPath = req.path;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      return res.status(400).end();
    }
    const lower = decodedPath.toLowerCase();
    if (
      lower.includes('..') ||
      /\/\./.test(lower) ||
      /\.(jsc|cjs|mjs|map|md|json|env|bak|log|bat|ps1|cmd|config)$/.test(lower) ||
      /^\/(server|scripts|functions|node_modules)(\/|$)/.test(lower)
    ) {
      return res.status(404).send('Not Found');
    }
    next();
  });

  app.use(cookieParser());
  app.use(express.json({ limit: '15mb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  });

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      firebaseReady: isFirebaseConfigured(),
      ...(isFirebaseConfigured() ? {} : { warning: getFirebaseInitError() })
    });
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/db', dbRoutes);
  app.use('/api/storage', storageRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', error: 'API endpoint không tồn tại.' });
  });

  const publicDir = resolvePublicDir();
  app.use(
    express.static(publicDir, {
      dotfiles: 'deny',
      index: ['index.html'],
      etag: true,
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-store');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      }
    })
  );

  app.use((err, _req, res, _next) => {
    const status = err?.statusCode || err?.status || 500;
    const message =
      status >= 500 && config.nodeEnv === 'production' && err?.code !== 'FIREBASE_ADMIN_NOT_CONFIGURED'
        ? 'Lỗi hệ thống nội bộ.'
        : err?.message || 'Lỗi không xác định.';
    if (status >= 500) {
      console.error('[ServerError]', err?.code || '', err?.message || err);
    }
    res.status(status).json({
      code: err?.code || 'INTERNAL_ERROR',
      error: message
    });
  });

  return app;
}

module.exports = { createApp };

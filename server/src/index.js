'use strict';

const config = require('./config');
const { createApp } = require('./app');
const { isFirebaseConfigured, getFirebaseInitError } = require('./firebaseAdmin');

const app = createApp();

const server = app.listen(config.port, config.host, () => {
  console.log(`To-Do-List Secure Server listening on http://${config.host}:${config.port}`);
  if (config.usingEphemeralSecret) {
    console.warn(
      '[SECURITY WARNING] SESSION_SECRET chưa được đặt hoặc quá ngắn (<32 ký tự). Đang dùng secret tạm thời (phiên đăng nhập sẽ mất khi khởi động lại server).'
    );
  }
  if (!isFirebaseConfigured()) {
    console.warn(`[FIREBASE WARNING] ${getFirebaseInitError()}`);
  }
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

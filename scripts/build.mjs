'use strict';

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';
import { minify as minifyHtml } from 'html-minifier-terser';
import bytenode from 'bytenode';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const buildTmpDir = path.join(rootDir, 'build-tmp');
const distDir = path.join(rootDir, 'dist-server');
const publicDir = path.join(distDir, 'public');
const adminPublicDir = path.join(publicDir, 'admin');

function resetDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  fs.mkdirSync(dirPath, { recursive: true });
}

function shortHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
}

function obfuscateClientJs(code) {
  const result = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.4,
    deadCodeInjection: true,
    deadCodeInjectionThreshold: 0.15,
    disableConsoleOutput: true,
    identifierNamesGenerator: 'hexadecimal',
    numbersToExpressions: true,
    renameGlobals: false,
    selfDefending: true,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 10,
    stringArray: true,
    stringArrayCallsTransform: true,
    stringArrayCallsTransformThreshold: 0.6,
    stringArrayEncoding: ['rc4'],
    stringArrayIndexShift: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayWrappersCount: 2,
    stringArrayWrappersType: 'function',
    transformObjectKeys: false,
    unicodeEscapeSequence: false
  });
  return result.getObfuscatedCode();
}

async function buildFrontend() {
  console.log('[1/4] Bundling and minifying frontend assets...');
  const appBundleOut = path.join(buildTmpDir, 'app.bundle.js');
  const adminBundleOut = path.join(buildTmpDir, 'admin.bundle.js');
  const recordingBundleOut = path.join(buildTmpDir, 'recording.bundle.js');
  const appCssOut = path.join(buildTmpDir, 'app.min.css');
  const adminCssOut = path.join(buildTmpDir, 'admin.min.css');
  const recordingCssOut = path.join(buildTmpDir, 'recording.min.css');

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'script.js')],
    outfile: appBundleOut,
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'admin/admin.js')],
    outfile: adminBundleOut,
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'recording.js')],
    outfile: recordingBundleOut,
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'style.css')],
    outfile: appCssOut,
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'admin/admin.css')],
    outfile: adminCssOut,
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'recording.css')],
    outfile: recordingCssOut,
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none'
  });

  console.log('[2/4] Obfuscating client JavaScript bundles...');
  const appObfuscated = obfuscateClientJs(fs.readFileSync(appBundleOut, 'utf8'));
  const adminObfuscated = obfuscateClientJs(fs.readFileSync(adminBundleOut, 'utf8'));
  const recordingObfuscated = obfuscateClientJs(fs.readFileSync(recordingBundleOut, 'utf8'));
  const appCss = fs.readFileSync(appCssOut, 'utf8');
  const adminCss = fs.readFileSync(adminCssOut, 'utf8');
  const recordingCss = fs.readFileSync(recordingCssOut, 'utf8');

  const appJsName = `app.${shortHash(appObfuscated)}.js`;
  const adminJsName = `admin.${shortHash(adminObfuscated)}.js`;
  const recordingJsName = `recording.${shortHash(recordingObfuscated)}.js`;
  const appCssName = `app.${shortHash(appCss)}.css`;
  const adminCssName = `admin.${shortHash(adminCss)}.css`;
  const recordingCssName = `recording.${shortHash(recordingCss)}.css`;

  fs.writeFileSync(path.join(publicDir, appJsName), appObfuscated, 'utf8');
  fs.writeFileSync(path.join(publicDir, appCssName), appCss, 'utf8');
  fs.writeFileSync(path.join(publicDir, recordingJsName), recordingObfuscated, 'utf8');
  fs.writeFileSync(path.join(publicDir, recordingCssName), recordingCss, 'utf8');
  fs.writeFileSync(path.join(adminPublicDir, adminJsName), adminObfuscated, 'utf8');
  fs.writeFileSync(path.join(adminPublicDir, adminCssName), adminCss, 'utf8');

  console.log('[3/4] Minifying HTML pages...');
  const rawMainHtml = fs
    .readFileSync(path.join(rootDir, 'index.html'), 'utf8')
    .replace('<link rel="stylesheet" href="style.css" />', `<link rel="stylesheet" href="${appCssName}" />`)
    .replace('<link rel="stylesheet" href="style.css">', `<link rel="stylesheet" href="${appCssName}">`)
    .replace(/<script\s+type="module"\s+src="firebase\.js"\s*><\/script>\s*/i, '')
    .replace(/<script\s+type="module"\s+src="script\.js"\s*><\/script>/i, `<script src="${appJsName}"></script>`);

  const minMainHtml = await minifyHtml(rawMainHtml, {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    minifyCSS: true,
    minifyJS: true
  });
  fs.writeFileSync(path.join(publicDir, 'index.html'), minMainHtml, 'utf8');

  const rawRecordingHtml = fs
    .readFileSync(path.join(rootDir, 'recording.html'), 'utf8')
    .replace(
      '<link rel="stylesheet" href="recording.css" />',
      `<link rel="stylesheet" href="${recordingCssName}" />`
    )
    .replace(
      '<script src="recording.js"></script>',
      `<script src="${recordingJsName}"></script>`
    );

  const minRecordingHtml = await minifyHtml(rawRecordingHtml, {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    minifyCSS: true,
    minifyJS: true
  });
  fs.writeFileSync(path.join(publicDir, 'recording.html'), minRecordingHtml, 'utf8');

  const rawAdminHtml = fs
    .readFileSync(path.join(rootDir, 'admin/index.html'), 'utf8')
    .replace('<link rel="stylesheet" href="admin.css">', `<link rel="stylesheet" href="${adminCssName}">`)
    .replace('<link rel="stylesheet" href="admin.css" />', `<link rel="stylesheet" href="${adminCssName}" />`)
    .replace(/<script\s+type="module"\s+src="\.\.\/firebase\.js"\s*><\/script>\s*/i, '')
    .replace(/<script\s+type="module"\s+src="admin\.js"\s*><\/script>/i, `<script src="${adminJsName}"></script>`);

  const minAdminHtml = await minifyHtml(rawAdminHtml, {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    minifyCSS: true,
    minifyJS: true
  });
  fs.writeFileSync(path.join(adminPublicDir, 'index.html'), minAdminHtml, 'utf8');
}

async function buildBackend() {
  console.log('[4/4] Bundling backend and compiling to V8 bytecode (.jsc)...');
  const serverBundlePath = path.join(buildTmpDir, 'server.bundle.cjs');
  const serverJscPath = path.join(distDir, 'server.jsc');

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'server/src/index.js')],
    outfile: serverBundlePath,
    bundle: true,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    minify: true,
    sourcemap: false,
    legalComments: 'none',
    external: [
      'bytenode',
      'cookie-parser',
      'dotenv',
      'express',
      'express-rate-limit',
      'firebase-admin',
      'helmet'
    ]
  });

  await bytenode.compileFile({
    filename: serverBundlePath,
    output: serverJscPath,
    compileAsModule: true
  });

  fs.writeFileSync(
    path.join(distDir, 'index.cjs'),
    "'use strict';\nrequire('bytenode');\nrequire('./server.jsc');\n",
    'utf8'
  );
}

function writeDeploymentFiles() {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const prodPkg = {
    name: rootPkg.name,
    version: rootPkg.version,
    private: true,
    main: 'index.cjs',
    scripts: {
      start: 'node index.cjs'
    },
    dependencies: rootPkg.dependencies,
    engines: rootPkg.engines
  };
  fs.writeFileSync(path.join(distDir, 'package.json'), JSON.stringify(prodPkg, null, 2) + '\n', 'utf8');

  const envExample = [
    '# Cấu hình Server Bảo Mật - Đổi tên file này thành .env trước khi chạy',
    'NODE_ENV=production',
    'PORT=3000',
    'HOST=127.0.0.1',
    'TRUST_PROXY=1',
    '',
    '# BẮT BUỘC đặt chuỗi ngẫu nhiên >= 64 ký tự hex (tạo bằng: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))")',
    'SESSION_SECRET=CHANGE_ME_TO_A_LONG_RANDOM_SECRET_AT_LEAST_64_CHARS',
    'SESSION_TTL_HOURS=12',
    '# Đặt true nếu chạy HTTPS qua IIS/SSL, auto sẽ tự nhận theo X-Forwarded-Proto',
    'COOKIE_SECURE=auto',
    '',
    '# Firebase Admin SDK Service Account (đặt file JSON vào thư mục secrets/ bên ngoài web root)',
    'FIREBASE_SERVICE_ACCOUNT_PATH=./secrets/serviceAccountKey.json',
    '# Dùng FIREBASE_SERVICE_ACCOUNT_JSON trên Vercel: có thể đặt JSON nguyên hoặc chuỗi Base64 của file JSON',
    'FIREBASE_SERVICE_ACCOUNT_JSON=',
    'FIREBASE_DATABASE_URL=https://to-do-list-9fdd5-default-rtdb.firebaseio.com',
    'FIREBASE_STORAGE_BUCKET=to-do-list-9fdd5.firebasestorage.app',
    '',
    '# Firebase Web API Key (chỉ dùng phía server để xác thực Super Admin, KHÔNG gửi xuống trình duyệt)',
    'FIREBASE_WEB_API_KEY=YOUR_FIREBASE_WEB_API_KEY',
    'MAX_UPLOAD_MB=10',
    '',
    '# API ghi âm (chỉ lưu phía server, không đưa vào frontend)',
    'RECORDING_API_BASE_URL=https://172.16.20.254:8088/openapi/v1.0',
    'RECORDING_USERNAME=YOUR_RECORDING_CLIENT_ID',
    'RECORDING_PASSWORD=YOUR_RECORDING_SECRET',
    '# Đặt true chỉ khi API dùng chứng chỉ hợp lệ',
    'RECORDING_TLS_REJECT_UNAUTHORIZED=false'
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(distDir, '.env.example'), envExample, 'utf8');

  const pm2Config = [
    'module.exports = {',
    '  apps: [',
    '    {',
    "      name: 'todo-list-secure-server',",
    "      script: './index.cjs',",
    '      instances: 1,',
    '      autorestart: true,',
    '      watch: false,',
    "      max_memory_restart: '512M',",
    '      env: {',
    "        NODE_ENV: 'production'",
    '      }',
    '    }',
    '  ]',
    '};'
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(distDir, 'ecosystem.config.cjs'), pm2Config, 'utf8');

  const webConfig = `<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <directoryBrowse enabled="false" />
    <httpProtocol>
      <customHeaders>
        <remove name="X-Powered-By" />
      </customHeaders>
    </httpProtocol>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <add segment="secrets" />
          <add segment="node_modules" />
        </hiddenSegments>
        <fileExtensions>
          <add fileExtension=".jsc" allowed="false" />
          <add fileExtension=".cjs" allowed="false" />
          <add fileExtension=".env" allowed="false" />
          <add fileExtension=".json" allowed="false" />
        </fileExtensions>
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="ReverseProxyToNode" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:3000/{R:1}" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
`;
  fs.writeFileSync(path.join(distDir, 'web.config'), webConfig, 'utf8');

  const startBat = `@echo off
setlocal
cd /d "%~dp0"
if not exist ".env" (
  echo [ERROR] Thieu file .env. Hay copy .env.example thanh .env va dien thong tin Firebase.
  pause
  exit /b 1
)
node index.cjs
`;
  fs.writeFileSync(path.join(distDir, 'start-server.bat'), startBat, 'utf8');

  fs.mkdirSync(path.join(distDir, 'secrets'), { recursive: true });
}

async function main() {
  resetDir(buildTmpDir);
  resetDir(distDir);
  fs.mkdirSync(adminPublicDir, { recursive: true });

  try {
    await buildFrontend();
    if (process.env.VERCEL === '1') {
      console.log('[Vercel] Skipping bytecode backend build; API is served by api/index.js.');
    } else {
      await buildBackend();
      writeDeploymentFiles();
    }
  } finally {
    fs.rmSync(buildTmpDir, { recursive: true, force: true });
  }

  console.log('\nBuild completed successfully!');
  console.log(`Output folder: ${distDir}`);
  console.log(`Node runtime version compiled for: ${process.version} (${process.platform}/${process.arch})`);
}

main().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});

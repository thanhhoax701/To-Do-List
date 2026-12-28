const SERVER_TS_SENTINEL = '__TDL_SERVER_TIMESTAMP__';
const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';

let lastPushTime = 0;
const lastRandChars = new Array(12).fill(0);

function generatePushId() {
    let now = Date.now();
    const duplicateTime = now === lastPushTime;
    lastPushTime = now;

    const timeStampChars = new Array(8);
    for (let i = 7; i >= 0; i--) {
        timeStampChars[i] = PUSH_CHARS.charAt(now % 64);
        now = Math.floor(now / 64);
    }

    let id = timeStampChars.join('');
    if (!duplicateTime) {
        for (let i = 0; i < 12; i++) {
            lastRandChars[i] = Math.floor(Math.random() * 64);
        }
    } else {
        let i = 11;
        while (i >= 0 && lastRandChars[i] === 63) {
            lastRandChars[i] = 0;
            i--;
        }
        if (i >= 0) lastRandChars[i]++;
    }
    for (let i = 0; i < 12; i++) {
        id += PUSH_CHARS.charAt(lastRandChars[i]);
    }
    return id;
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

// Pure-JS SHA-256 so optimistic transactions work on both HTTP (LAN/localhost) and HTTPS
function sha256Hex(str) {
    const utf8 = new TextEncoder().encode(String(str));
    const K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const bitLen = utf8.length * 8;
    const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(utf8);
    padded[utf8.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
        for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
        for (let i = 16; i < 64; i++) {
            const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
            const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        let [a, b, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
            const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
            const ch = (e & f) ^ (~e & g);
            const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const temp2 = (S0 + maj) >>> 0;
            h = g; g = f; f = e; e = (d + temp1) >>> 0;
            d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
        }
        H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
        H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
        H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
        H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

async function apiFetch(url, options = {}) {
    const apiBaseUrl = getLocalApiBaseUrl();
    const resp = await fetch(`${apiBaseUrl}${url}`, {
        credentials: 'include',
        ...options,
        headers: {
            ...(options.body && !(options.body instanceof Blob) && !(options.body instanceof ArrayBuffer)
                ? { 'Content-Type': 'application/json' }
                : {}),
            ...(options.headers || {})
        }
    });
    const text = await resp.text();
    let data = {};
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { error: text };
        }
    }
    if (!resp.ok) {
        const err = new Error(data?.error || `HTTP ${resp.status}`);
        err.code = data?.code || `HTTP_${resp.status}`;
        err.status = resp.status;
        throw err;
    }
    return data;
}

function getLocalApiBaseUrl() {
    if (typeof window === 'undefined') return '';
    const { hostname, port, protocol } = window.location;
    const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
    return isLocalHost && port === '5502'
        ? `${protocol}//${hostname}:3000`
        : '';
}

function normalizeClientPath(rawPath) {
    return String(rawPath || '')
        .split('/')
        .filter(Boolean)
        .join('/');
}

function makeSnapshot(key, val, entries = null) {
    const existsFlag = val !== null && val !== undefined;
    const childEntries = Array.isArray(entries)
        ? entries
        : val && typeof val === 'object' && !Array.isArray(val)
          ? Object.entries(val)
          : [];

    return {
        key: key || null,
        exists() {
            return existsFlag;
        },
        val() {
            return existsFlag ? val : null;
        },
        forEach(callback) {
            for (const [childKey, childVal] of childEntries) {
                const cancel = callback(makeSnapshot(childKey, childVal));
                if (cancel === true) return true;
            }
            return false;
        },
        child(subPath) {
            const parts = normalizeClientPath(subPath).split('/').filter(Boolean);
            let cur = val;
            let lastKey = key;
            for (const p of parts) {
                lastKey = p;
                cur = cur && typeof cur === 'object' ? cur[p] : null;
            }
            return makeSnapshot(lastKey, cur === undefined ? null : cur);
        }
    };
}

export const auth = {
    currentUser: null,
    async authStateReady() {
        await apiGetSession();
    }
};

export const db = { __type: 'apiDb' };
export const storage = { __type: 'apiStorage' };

export function ref(_db, path = '') {
    const norm = normalizeClientPath(path);
    const segments = norm ? norm.split('/') : [];
    return {
        __type: 'dbRef',
        path: norm,
        key: segments.length ? segments[segments.length - 1] : null,
        query: null
    };
}

export function query(baseRef, ...constraints) {
    const merged = { ...(baseRef.query || {}) };
    for (const c of constraints) {
        if (c && typeof c === 'object') Object.assign(merged, c);
    }
    return { ...baseRef, query: merged };
}

export function orderByChild(field) {
    return { orderByChild: field };
}
export function limitToLast(n) {
    return { limitToLast: n };
}
export function limitToFirst(n) {
    return { limitToFirst: n };
}
export function startAt(v) {
    return { startAt: v };
}
export function endAt(v) {
    return { endAt: v };
}

export async function get(refOrQuery) {
    const payload = await apiFetch('/api/db/get', {
        method: 'POST',
        body: JSON.stringify({
            path: refOrQuery?.path || '',
            query: refOrQuery?.query || null
        })
    });
    return makeSnapshot(refOrQuery?.key || null, payload.exists ? payload.val : null, payload.entries);
}

export async function set(refObj, value) {
    await apiFetch('/api/db/set', {
        method: 'POST',
        body: JSON.stringify({ path: refObj?.path || '', value })
    });
}

export async function update(refObj, updates) {
    await apiFetch('/api/db/update', {
        method: 'POST',
        body: JSON.stringify({ path: refObj?.path || '', updates })
    });
}

export function push(refObj, value) {
    const basePath = refObj?.path || '';
    if (arguments.length < 2 || value === undefined) {
        const key = generatePushId();
        const childPath = basePath ? `${basePath}/${key}` : key;
        return { __type: 'dbRef', path: childPath, key, query: null };
    }
    return apiFetch('/api/db/push', {
        method: 'POST',
        body: JSON.stringify({ path: basePath, value, hasValue: true })
    }).then((res) => {
        const childPath = basePath ? `${basePath}/${res.key}` : res.key;
        return { __type: 'dbRef', path: childPath, key: res.key, query: null };
    });
}

export async function remove(refObj) {
    await apiFetch('/api/db/remove', {
        method: 'POST',
        body: JSON.stringify({ path: refObj?.path || '' })
    });
}

export function onValue(refObj, callback, errorCallback) {
    const path = refObj?.path || '';
    const apiBaseUrl = getLocalApiBaseUrl();
    const es = new EventSource(`${apiBaseUrl}/api/db/watch?path=${encodeURIComponent(path)}`, {
        withCredentials: true
    });
    let closed = false;

    es.addEventListener('value', (event) => {
        if (closed) return;
        try {
            const payload = JSON.parse(event.data);
            callback(makeSnapshot(refObj?.key || null, payload.exists ? payload.val : null, payload.entries));
        } catch (err) {
            errorCallback?.(err);
        }
    });

    es.addEventListener('db_error', (event) => {
        if (closed) return;
        try {
            const payload = JSON.parse(event.data);
            const err = new Error(payload?.message || 'Lỗi theo dõi dữ liệu.');
            err.code = payload?.code || 'WATCH_ERROR';
            errorCallback?.(err);
        } catch (err) {
            errorCallback?.(err);
        }
    });

    es.onerror = () => {
        if (closed || es.readyState === EventSource.CONNECTING) return;
        const err = new Error('Mất kết nối theo dõi dữ liệu với máy chủ.');
        err.code = 'NETWORK_ERROR';
        errorCallback?.(err);
    };

    return () => {
        closed = true;
        es.close();
    };
}

export async function runTransaction(refObj, updater) {
    for (let attempt = 0; attempt < 8; attempt++) {
        const currentSnap = await get(refObj);
        const currentVal = currentSnap.exists() ? currentSnap.val() : null;
        const nextVal = updater(currentVal);
        if (nextVal === undefined) {
            return { committed: false, snapshot: currentSnap };
        }
        const expectedHash = sha256Hex(canonicalStringify(currentVal));
        const res = await apiFetch('/api/db/transaction-cas', {
            method: 'POST',
            body: JSON.stringify({
                path: refObj?.path || '',
                expectedHash,
                nextValue: nextVal,
                deleted: nextVal === null
            })
        });
        const snap = makeSnapshot(
            refObj?.key || null,
            res.snapshot?.exists ? res.snapshot.val : null,
            res.snapshot?.entries
        );
        if (res.committed) {
            return { committed: true, snapshot: snap };
        }
    }
    const finalSnap = await get(refObj);
    return { committed: false, snapshot: finalSnap };
}

export function serverTimestamp() {
    return SERVER_TS_SENTINEL;
}

export function firebaseStorageRef(_storage, path) {
    return { __type: 'storageRef', path: normalizeClientPath(path), downloadUrl: '' };
}

export async function uploadBytes(storageRefObj, fileOrBlob, metadata = {}) {
    const contentType = metadata?.contentType || fileOrBlob?.type || 'application/octet-stream';
    const data = await apiFetch('/api/storage/upload', {
        method: 'POST',
        headers: {
            'Content-Type': contentType,
            'X-File-Content-Type': contentType,
            'X-Storage-Path': storageRefObj.path
        },
        body: fileOrBlob
    });
    return {
        ref: {
            ...storageRefObj,
            path: data.path,
            downloadUrl: data.downloadUrl
        }
    };
}

export async function getDownloadURL(storageRefObj) {
    return (
        storageRefObj?.downloadUrl ||
        `/api/storage/file?path=${encodeURIComponent(storageRefObj?.path || '')}`
    );
}

export async function apiPinLogin(pin) {
    const data = await apiFetch('/api/auth/pin', {
        method: 'POST',
        body: JSON.stringify({ pin })
    });
    auth.currentUser = data.user || null;
    return data.user;
}

export async function apiSuperAdminLogin(email, password, accessType = 'Ứng dụng') {
    const data = await apiFetch('/api/auth/superadmin', {
        method: 'POST',
        body: JSON.stringify({ email, password, accessType })
    });
    auth.currentUser = data.user || null;
    return data.user;
}

export async function apiGetSession() {
    const data = await apiFetch('/api/auth/session', { method: 'GET' });
    auth.currentUser = data.authenticated ? data.user : null;
    return data;
}

export async function signOut() {
    auth.currentUser = null;
    try {
        await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
        // Ignore network errors during logout
    }
}

export function isSignInWithEmailLink() {
    return false;
}
export async function sendSignInLinkToEmail() {
    throw new Error('Email link sign-in is disabled in server-protected mode.');
}
export async function signInWithEmailLink() {
    throw new Error('Email link sign-in is disabled in server-protected mode.');
}
export async function signInWithEmailAndPassword(_auth, email, password) {
    const user = await apiSuperAdminLogin(email, password, 'Quản trị');
    return { user };
}

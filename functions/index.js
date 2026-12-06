import { HttpsError, onCall } from 'firebase-functions/v2/https';

const imageUrlCache = new Map();
const maxHtmlBytes = 2 * 1024 * 1024;
const cacheDurationMs = 60 * 60 * 1000;
const maxCachedImageUrls = 500;

function getImgBbShortCode(value) {
    if (typeof value !== 'string' || value.length > 2048) {
        throw new HttpsError('invalid-argument', 'Vui lòng cung cấp link ImgBB hợp lệ.');
    }

    let url;
    try {
        url = new URL(value);
    } catch (error) {
        throw new HttpsError('invalid-argument', 'Link ImgBB không hợp lệ.');
    }

    if (
        url.protocol !== 'https:' ||
        !['ibb.co', 'www.ibb.co'].includes(url.hostname) ||
        url.username ||
        url.password ||
        url.port
    ) {
        throw new HttpsError('invalid-argument', 'Chỉ hỗ trợ link trang chia sẻ ImgBB.');
    }

    const match = url.pathname.match(/^\/([A-Za-z0-9]+)\/?$/);
    if (!match) {
        throw new HttpsError('invalid-argument', 'Link ImgBB không có mã ảnh hợp lệ.');
    }
    return match[1];
}

function getHtmlAttribute(tag, name) {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = tag.match(new RegExp(`\\b${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
    return match ? (match[1] ?? match[2] ?? match[3] ?? '') : '';
}

function getImgBbImageUrl(html) {
    const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
    const imageMeta = metaTags.find(tag =>
        getHtmlAttribute(tag, 'property').toLowerCase() === 'og:image'
    );
    if (!imageMeta) {
        throw new HttpsError('not-found', 'Không tìm thấy ảnh trong trang ImgBB.');
    }

    const rawImageUrl = getHtmlAttribute(imageMeta, 'content')
        .replace(/&amp;/gi, '&')
        .trim();
    let imageUrl;
    try {
        imageUrl = new URL(rawImageUrl);
    } catch (error) {
        throw new HttpsError('failed-precondition', 'ImgBB trả về URL ảnh không hợp lệ.');
    }
    if (imageUrl.protocol !== 'https:' || imageUrl.hostname !== 'i.ibb.co') {
        throw new HttpsError('failed-precondition', 'ImgBB trả về host ảnh không được hỗ trợ.');
    }
    return imageUrl.href;
}

async function readLimitedHtml(response) {
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > maxHtmlBytes) {
        throw new HttpsError('resource-exhausted', 'Trang ImgBB quá lớn để xử lý.');
    }
    if (!response.body) {
        throw new HttpsError('unavailable', 'Không đọc được nội dung trang ImgBB.');
    }

    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxHtmlBytes) {
            await reader.cancel();
            throw new HttpsError('resource-exhausted', 'Trang ImgBB quá lớn để xử lý.');
        }
        chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
}

export const resolveImgBbImageUrl = onCall(
    {
        region: 'us-central1',
        timeoutSeconds: 15,
        maxInstances: 10,
        memory: '256MiB'
    },
    async request => {
        const shortCode = getImgBbShortCode(request.data?.url);
        const cached = imageUrlCache.get(shortCode);
        if (cached && cached.expiresAt > Date.now()) return { url: cached.url };

        let response;
        try {
            response = await fetch(`https://ibb.co/${shortCode}`, {
                headers: {
                    'Accept': 'text/html',
                    'User-Agent': 'Mozilla/5.0 (compatible; To-Do-List-Image-Link-Resolver/1.0)'
                },
                redirect: 'error',
                signal: AbortSignal.timeout(10_000)
            });
        } catch (error) {
            const code = error?.name === 'TimeoutError' ? 'deadline-exceeded' : 'unavailable';
            throw new HttpsError(code, 'Không thể truy cập trang ImgBB lúc này.');
        }

        if (!response.ok) {
            throw new HttpsError('not-found', 'Không tìm thấy trang ảnh ImgBB.');
        }
        if (!response.headers.get('content-type')?.toLowerCase().includes('text/html')) {
            throw new HttpsError('failed-precondition', 'Link ImgBB không trỏ đến trang ảnh.');
        }

        const html = await readLimitedHtml(response);
        const imageUrl = getImgBbImageUrl(html);
        if (imageUrlCache.size >= maxCachedImageUrls) {
            imageUrlCache.delete(imageUrlCache.keys().next().value);
        }
        imageUrlCache.set(shortCode, { url: imageUrl, expiresAt: Date.now() + cacheDurationMs });
        return { url: imageUrl };
    }
);

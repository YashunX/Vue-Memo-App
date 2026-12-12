const { get, put, BlobPreconditionFailedError } = require('@vercel/blob');
const { randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const derive = require('node:util').promisify(scrypt);

async function authorized(password) {
    if (typeof password !== 'string' || !password || password.length > 256) return false;
    const [salt, hash] = (process.env.MEMO_PASSWORD_HASH || '').split(':');
    if (!salt || !/^[a-f0-9]{128}$/.test(hash)) return false;
    const actual = await derive(password, salt, 64);
    return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}

function fields(memo) {
    const values = {};
    for (const [name, limit] of Object.entries({title: 200, content: 10000, category: 80, image: 2048})) {
        const value = memo?.[name];
        if (typeof value !== 'string' || value.length > limit || (name !== 'image' && !value.trim())) return null;
        values[name] = value.trim();
    }
    if (values.image && (!URL.canParse(values.image) || new URL(values.image).protocol !== 'https:')) return null;
    return values;
}

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const fail = (code, error) => res.status(code).json({error});
    const conflict = () => fail(409, 'ほかの画面で内容が変わりました。再読み込みしてください。');
    const method = req.method;
    if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(method)) return fail(405, '未対応の操作です。');
    try {
        const body = req.body || {};
        if (method !== 'GET') {
            if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'JSONが必要です。');
            if (!await authorized(body.password)) return fail(403, 'パスワードが違います。');
        }
        const file = await get('memos.json', {access: 'private', useCache: false});
        if (!file) return fail(503, 'メモが初期化されていません。');
        const {memos} = await new Response(file.stream).json();
        const version = file.blob.etag;
        if (method === 'GET') return res.json({memos, version});
        if (body.version !== version) return conflict();

        const index = memos.findIndex(m => m.id === body.id);
        if (method !== 'POST' && index < 0) return fail(404, 'メモが見つかりません。');
        if (method === 'DELETE') {
            memos.splice(index, 1);
        } else {
            const memo = fields(body.memo);
            if (!memo) return fail(400, '入力内容を確認してください。画像にはHTTPSのURLを指定してください。');
            if (method === 'POST') memos.push({...memo, id: randomUUID(), createdAt: new Date().toISOString()});
            else Object.assign(memos[index], memo);
        }

        const saved = await put('memos.json', JSON.stringify({memos}), {
            access: 'private', addRandomSuffix: false, allowOverwrite: true,
            contentType: 'application/json', ifMatch: version
        });
        return res.json({memos, version: saved.etag});
    } catch (error) {
        if (error instanceof BlobPreconditionFailedError) return conflict();
        return fail(500, 'メモを処理できませんでした。');
    }
};

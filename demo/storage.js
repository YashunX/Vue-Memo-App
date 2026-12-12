// Vercel のビルド時に app/storage.js と差し替える。
const storageKey = 'my-memo-app:v1';

const memoStorage = {
    browserOnly: true,
    async list() {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) return JSON.parse(saved);

        const response = await fetch('/sample.json');
        if (!response.ok) throw new Error('サンプルを読み込めませんでした。');
        const { memos } = await response.json();
        localStorage.setItem(storageKey, JSON.stringify(memos));
        return memos;
    },
    async add(memo) {
        const memos = await this.list();
        memos.push({ ...memo, id: crypto.randomUUID() });
        localStorage.setItem(storageKey, JSON.stringify(memos));
    },
    async remove(id) {
        const memos = await this.list();
        localStorage.setItem(storageKey, JSON.stringify(memos.filter(m => m.id !== id)));
    }
};

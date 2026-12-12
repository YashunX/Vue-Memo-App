// 公開版だけ、共有メモの読み書きを Vercel Functions に任せる。
const memoStorage = {
    shared: true,
    async request(method, changes) {
        const options = {method};
        if (changes) {
            options.headers = {'Content-Type': 'application/json'};
            options.body = JSON.stringify({...changes, version: this.version});
        }
        const response = await fetch('/api/memos', options);
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || '保存できませんでした。');
        this.version = result.version;
        return result.memos;
    },
    list() { return this.request('GET'); },
    add(memo, password) { return this.request('POST', {memo, password}); },
    update(id, memo, password) { return this.request('PATCH', {id, memo, password}); },
    remove(id, password) { return this.request('DELETE', {id, password}); }
};

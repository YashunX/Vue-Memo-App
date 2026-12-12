// Docker Compose で起動する json-server を利用する。
const memoApi = 'http://localhost:3000/memos';

const memoStorage = {
    async list() {
        const response = await fetch(memoApi);
        if (!response.ok) throw new Error('メモの取得に失敗しました。');
        return response.json();
    },
    async add(memo) {
        const response = await fetch(memoApi, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(memo)
        });
        if (!response.ok) throw new Error('メモの追加に失敗しました。');
    },
    async remove(id) {
        const response = await fetch(`${memoApi}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('メモの削除に失敗しました。');
    }
};

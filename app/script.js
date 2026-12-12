// script.js

const { createApp } = Vue;

createApp({
    data() {
        return {
            shared: Boolean(memoStorage.shared),
            editingId: null,
            deleting: false,
            password: '',
            saving: false,
            saveError: '',
            memos: [],
            newMemo: { // 新規作成フォーム用のデータオブジェクト
                title: '',
                content: '',
                category: '',
                image: ''
            },
            searchTerm: '', // 検索キーワード
            selectedCategory: '', // 選択中のカテゴリ
            showAddModal: false, // 新規追加モーダルの表示状態
            loading: true, // ローディング状態の管理
            categoryColors: {} // カテゴリごとの色をキャッシュするオブジェクト
        };
    },
    computed: {
        /**
         * 検索とカテゴリフィルタを適用した後のメモ一覧を返す算出プロパティ
         */
        filteredMemos() {
            // 1. カテゴリで絞り込み
            let filtered = this.selectedCategory
                ? this.memos.filter(memo => memo.category === this.selectedCategory)
                : this.memos;

            // 2. 検索キーワードで絞り込み
            if (this.searchTerm) {
                const lowerCaseSearchTerm = this.searchTerm.toLowerCase();
                filtered = filtered.filter(memo =>
                    memo.title.toLowerCase().includes(lowerCaseSearchTerm) ||
                    memo.content.toLowerCase().includes(lowerCaseSearchTerm)
                );
            }
            
            // 3. 作成日時の降順（新しいものが上）にソートして返す
            return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        },
        /**
         * 既存のメモからカテゴリのユニークなリストを生成する算出プロパティ
         */
        categories() {
            // Setを使って重複を除いたカテゴリのリストを作成
            const categorySet = new Set(this.memos.map(memo => memo.category));
            return Array.from(categorySet).sort(); // アルファベット順にソート
        }
    },
    methods: {
        /**
         * 保存先から全てのメモを取得する
         */
        async fetchMemos() {
            this.loading = true;
            try {
                this.memos = await memoStorage.list();
            } catch (error) {
                console.error("メモの取得に失敗しました:", error);
                alert("データの読み込みに失敗しました。");
            } finally {
                this.loading = false;
            }
        },
        openChange(memo, action) {
            this.editingId = memo.id;
            this.deleting = action === 'delete';
            this.newMemo = { ...memo };
            this.showAddModal = true;
        },
        async saveMemo() {
            if (this.saving) return;
            if (!this.deleting && (!this.newMemo.title.trim() || !this.newMemo.content.trim() || !this.newMemo.category.trim())) {
                alert("タイトル、内容、カテゴリは必須です。");
                return;
            }
            this.saving = true;
            this.saveError = '';
            try {
                if (this.deleting) {
                    this.memos = await memoStorage.remove(this.editingId, this.password);
                } else if (this.editingId !== null) {
                    this.memos = await memoStorage.update(this.editingId, this.newMemo, this.password);
                } else if (this.shared) {
                    this.memos = await memoStorage.add(this.newMemo, this.password);
                } else {
                    await memoStorage.add({ ...this.newMemo, createdAt: new Date().toISOString() });
                    await this.fetchMemos();
                }
            } catch (error) {
                if (this.shared) this.saveError = error.message;
                else alert("メモの追加に失敗しました。");
                return;
            } finally {
                this.password = '';
                this.saving = false;
            }
            this.closeAddModal();
        },
        /**
         * 指定されたIDのメモを削除する
         * @param {number|string} id - 削除するメモのID
         */
        async deleteMemo(id) {
            if (!confirm("本当にこのメモを削除しますか？")) return;
            
            try {
                await memoStorage.remove(id);
                await this.fetchMemos(); // リストを更新
            } catch (error) {
                console.error("メモの削除エラー:", error);
                alert("メモの削除に失敗しました。");
            }
        },
        /**
         * 新規追加モーダルを開く
         */
        openAddModal() {
            this.showAddModal = true;
        },
        /**
         * 新規追加モーダルを閉じ、フォームの内容をリセットする
         */
        closeAddModal() {
            if (this.saving) return;
            this.password = '';
            this.saveError = '';
            this.editingId = null;
            this.deleting = false;
            this.showAddModal = false;
            this.newMemo = { title: '', content: '', category: '', image: '' };
        },
        /**
         * 画像の読み込みに失敗した場合に代替画像を表示する
         * @param {Event} event - エラーイベント
         */
        onImageError(event) {
            event.target.src = 'https://placehold.co/600x400/ccc/999?text=画像なし';
        },
        /**
         * カテゴリ名に基づいてユニークな色を生成して返す
         * @param {string} category - カテゴリ名
         * @returns {string} - CSSのHSLカラーコード
         */
        getCategoryColor(category) {
            if (!this.categoryColors[category]) {
                let hash = 0;
                for (let i = 0; i < category.length; i++) {
                    hash = category.charCodeAt(i) + ((hash << 5) - hash);
                }
                const h = hash % 360;
                this.categoryColors[category] = `hsl(${h}, 60%, 50%)`;
            }
            return this.categoryColors[category];
        }
    },
    /**
     * Vueインスタンスがマウントされた後に実行されるライフサイクルフック
     */
    mounted() {
        this.fetchMemos(); // 初期データを取得

        // Escapeキーでモーダルを閉じられるようにイベントリスナーを設定
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.showAddModal) {
                this.closeAddModal();
            }
        });
    }
}).mount('#app');
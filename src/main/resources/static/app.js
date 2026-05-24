const state = {
    categories: [],
    memos: [],
    activeCategoryId: null
};

// === API ===
const api = {
    async getCategories() {
        const res = await fetch('/api/categories');
        return res.json();
    },
    async createCategory(name) {
        const res = await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
        return res.json();
    },
    async deleteCategory(id) {
        await fetch('/api/categories/' + id, { method: 'DELETE' });
    },
    async getMemos(categoryId) {
        let url = '/api/memos';
        if (categoryId) url += '?categoryId=' + categoryId;
        const res = await fetch(url);
        return res.json();
    },
    async createMemo(title, content, categoryId) {
        const res = await fetch('/api/memos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, categoryId })
        });
        return res.json();
    },
    async deleteMemo(id) {
        await fetch('/api/memos/' + id, { method: 'DELETE' });
    }
};

// === Render ===
function renderCategories() {
    const list = document.getElementById('category-list');
    list.innerHTML = '<li data-id="" class="' + (state.activeCategoryId === null ? 'active' : '') + '">全部</li>';

    state.categories.forEach(c => {
        const li = document.createElement('li');
        li.dataset.id = c.id;
        if (state.activeCategoryId === c.id) li.classList.add('active');
        li.innerHTML = '<span>' + escapeHtml(c.name) + '</span><span class="del-cat" data-id="' + c.id + '">&times;</span>';
        list.appendChild(li);
    });
}

function renderMemos() {
    const list = document.getElementById('memo-list');
    if (state.memos.length === 0) {
        list.innerHTML = '<div class="empty">暂无备忘录</div>';
        return;
    }
    list.innerHTML = state.memos.map(m => `
        <div class="memo-card" data-id="${m.id}">
            <h4>${escapeHtml(m.title)}</h4>
            <p>${escapeHtml(m.content || '')}</p>
            <div class="meta">
                <span class="badge">${escapeHtml(m.category?.name || '未分类')}</span>
                ${formatTime(m.createdAt)}
            </div>
        </div>
    `).join('');
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatTime(t) {
    if (!t) return '';
    return new Date(t).toLocaleString('zh-CN');
}

// === Load ===
async function loadCategories() {
    state.categories = await api.getCategories();
    renderCategories();
    updateCategorySelect();
}

async function loadMemos() {
    state.memos = await api.getMemos(state.activeCategoryId);
    renderMemos();
    updateHeader();
}

function updateHeader() {
    const h = document.getElementById('current-category');
    if (state.activeCategoryId === null) {
        h.textContent = '全部备忘录';
    } else {
        const c = state.categories.find(c => c.id === state.activeCategoryId);
        h.textContent = c ? c.name : '备忘录';
    }
}

function updateCategorySelect() {
    const sel = document.getElementById('memo-category-select');
    sel.innerHTML = '<option value="">选择分类</option>' +
        state.categories.map(c => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join('');
    if (state.activeCategoryId) {
        sel.value = state.activeCategoryId;
    }
}

// === Events ===
document.getElementById('category-list').addEventListener('click', async (e) => {
    if (e.target.classList.contains('del-cat')) {
        e.stopPropagation();
        const id = parseInt(e.target.dataset.id);
        await api.deleteCategory(id);
        if (state.activeCategoryId === id) state.activeCategoryId = null;
        await loadCategories();
        await loadMemos();
        return;
    }
    const li = e.target.closest('li');
    if (!li) return;
    const id = li.dataset.id;
    state.activeCategoryId = id ? parseInt(id) : null;
    renderCategories();
    await loadMemos();
});

document.getElementById('add-category-btn').addEventListener('click', async () => {
    const input = document.getElementById('new-category');
    const name = input.value.trim();
    if (!name) return;
    await api.createCategory(name);
    input.value = '';
    await loadCategories();
});

document.getElementById('new-category').addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
        document.getElementById('add-category-btn').click();
    }
});

document.getElementById('memo-list').addEventListener('click', async (e) => {
    const card = e.target.closest('.memo-card');
    if (!card) return;
    const id = parseInt(card.dataset.id);
    const memo = state.memos.find(m => m.id === id);
    if (!memo) return;
    showDetail(memo);
});

document.getElementById('new-memo-btn').addEventListener('click', () => {
    updateCategorySelect();
    document.getElementById('memo-list').classList.add('hidden');
    document.getElementById('memo-detail').classList.add('hidden');
    document.getElementById('memo-editor').classList.remove('hidden');
    document.getElementById('memo-title').value = '';
    document.getElementById('memo-content').value = '';
});

document.getElementById('cancel-memo-btn').addEventListener('click', () => {
    document.getElementById('memo-editor').classList.add('hidden');
    document.getElementById('memo-list').classList.remove('hidden');
});

document.getElementById('save-memo-btn').addEventListener('click', async () => {
    const title = document.getElementById('memo-title').value.trim();
    const content = document.getElementById('memo-content').value.trim();
    const categoryId = document.getElementById('memo-category-select').value;
    if (!title || !categoryId) return alert('请填写标题并选择分类');
    await api.createMemo(title, content, parseInt(categoryId));
    document.getElementById('memo-editor').classList.add('hidden');
    document.getElementById('memo-list').classList.remove('hidden');
    await loadMemos();
});

document.getElementById('back-btn').addEventListener('click', () => {
    document.getElementById('memo-detail').classList.add('hidden');
    document.getElementById('memo-list').classList.remove('hidden');
});

document.getElementById('delete-memo-btn').addEventListener('click', async () => {
    const id = parseInt(document.getElementById('memo-detail').dataset.id);
    await api.deleteMemo(id);
    document.getElementById('memo-detail').classList.add('hidden');
    document.getElementById('memo-list').classList.remove('hidden');
    await loadMemos();
});

function showDetail(memo) {
    document.getElementById('memo-list').classList.add('hidden');
    document.getElementById('memo-editor').classList.add('hidden');
    const detail = document.getElementById('memo-detail');
    detail.dataset.id = memo.id;
    detail.classList.remove('hidden');
    document.getElementById('detail-title').textContent = memo.title;
    document.getElementById('detail-category').textContent = memo.category?.name || '未分类';
    document.getElementById('detail-time').textContent = formatTime(memo.createdAt);
    document.getElementById('detail-content').textContent = memo.content || '';
}

// === Init ===
loadCategories().then(() => loadMemos());

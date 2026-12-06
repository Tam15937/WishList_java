// Единая точка общения с сервером: все fetch-запросы приложения.
// Смена эндпоинта = правка только здесь.

async function request(url, options = {}) {
    const res = await fetch(url, options);
    if (!res.ok) {
        let message = `Ошибка запроса (${res.status})`;
        try {
            const body = await res.json();
            if (body && body.error) message = body.error;
        } catch (_) {
            // тело не JSON — оставляем общий текст
        }
        throw new Error(message);
    }
    // 204 No Content (успешное удаление) и пустое тело — JSON парсить нечего
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

function readUserIdFromCookie() {
    const cookie = document.cookie.split('; ').find(row => row.startsWith('user_id='));
    return cookie ? parseInt(cookie.split('=')[1], 10) : null;
}

export const api = {
    readUserIdFromCookie,

    loadLists: () => request('/lists'),

    loadListItems: (listId) => request(`/items/list/${listId}`),

    // Возвращает HTTP-статус: 200 — успех, 409 — кто-то уже изменил элемент
    async toggleItem(itemId) {
        const res = await fetch(`/items/${itemId}/toggle`, { method: 'POST' });
        return res.status;
    },

    createList: (data) => request('/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    updateList: (listId, data) => request(`/lists/${listId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    deleteList: (listId) => request(`/lists/${listId}`, { method: 'DELETE' }),

    login: (payload) => request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }),

    register: (payload) => request('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }),

    async logout() {
        try {
            await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
        } catch (_) {
            // логаут должен пройти в любом случае
        }
        window.location.href = '/';
    }
};

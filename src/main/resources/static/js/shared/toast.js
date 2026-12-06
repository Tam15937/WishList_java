// Единая точка уведомлений: аккуратные окна СВЕРХУ страницы.
// toast('Текст')          — зелёная точка: уведомление об успехе
// toast('Текст', 'error') — красная точка: ошибка
// Тосты не блокируют экран (клики проходят насквозь), исчезают
// по таймеру или при первом же действии пользователя.

const AUTO_DISMISS_MS = 4000;
const STYLE_ID = 'toast-styles';
const CONTAINER_ID = 'toast-container';

function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
.toasts {
    position: fixed;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3000;
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
    pointer-events: none;
    width: max-content;
    max-width: 92vw;
}

.toast {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #fff;
    color: #333;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    padding: 10px 16px;
    font-size: 1em;
    animation: toast-in 0.2s ease;
}

.toast-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    flex-shrink: 0;
    background: #4caf50;
}

.toast-error .toast-dot {
    background: #f44336;
}

@keyframes toast-in {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
}`;
    document.head.appendChild(style);
}

function ensureContainer() {
    ensureStyles();
    let container = document.getElementById(CONTAINER_ID);
    if (!container) {
        container = document.createElement('div');
        container.id = CONTAINER_ID;
        container.className = 'toasts';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
    }
    return container;
}

// Любое действие пользователя убирает все тосты (слушатель ставится один раз)
document.addEventListener('pointerdown', () => {
    const container = document.getElementById(CONTAINER_ID);
    if (container) container.innerHTML = '';
});

export function toast(message, type = 'success') {
    const container = ensureContainer();
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    el.appendChild(dot);
    el.appendChild(document.createTextNode(message));
    container.appendChild(el);

    setTimeout(() => el.remove(), AUTO_DISMISS_MS);
}

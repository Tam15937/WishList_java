// Обёртка над SockJS/STOMP: подключение, подписки, рассылка обновлений.
// SockJS и Stomp приходят из js/libs обычными <script> — здесь берём их как глобальные.

const CONNECT_RETRY_MS = 5000;
const HEARTBEAT_MS = 10000;

export class WsClient {
    constructor() {
        this.client = null;
        this.connected = false;
        this.currentCategoryId = null;   // подписка на активный список
        this.onGlobalUpdate = null;      // обработчик глобальных обновлений
        this.categoryHandler = null;     // обработчик обновлений активного списка
    }

    connect({ onGlobalUpdate }) {
        this.onGlobalUpdate = onGlobalUpdate;
        this._connect();
    }

    _connect() {
        if (this.connected) return;

        this.client = Stomp.over(new SockJS('/ws'));
        this.client.heartbeat.outgoing = HEARTBEAT_MS;
        this.client.heartbeat.incoming = HEARTBEAT_MS;

        this.client.connect(
            {},
            () => {
                this.connected = true;

                this.client.subscribe('/topic/global', (message) => {
                    const update = JSON.parse(message.body);
                    if (this.onGlobalUpdate) this.onGlobalUpdate(update);
                });

                this._subscribeCategoryIfNeeded();
            },
            () => {
                this.connected = false;
                setTimeout(() => this._connect(), CONNECT_RETRY_MS);
            }
        );
    }

    // Подписаться на обновления активного списка (старая подписка снимается)
    subscribeCategory(listId, onUpdate) {
        if (this.categorySubscription) {
            this._unsubscribeCategory();
        }
        this.currentCategoryId = listId;
        this.categoryHandler = onUpdate;
        this._subscribeCategoryIfNeeded();
    }

    _subscribeCategoryIfNeeded() {
        if (!this.connected || !this.currentCategoryId) return;
        if (this.categorySubscription) return;

        const listId = this.currentCategoryId;
        this.categorySubscription = this.client.subscribe(`/topic/category.${listId}`, (message) => {
            const update = JSON.parse(message.body);
            if (this.categoryHandler) this.categoryHandler(update);
        });
    }

    _unsubscribeCategory() {
        if (this.categorySubscription) {
            this.categorySubscription.unsubscribe();
            this.categorySubscription = null;
        }
    }

    sendGlobalUpdate() {
        if (!this.connected) return;
        this.client.send('/app/global.update', {}, JSON.stringify({
            blockKey: 'lists-overview',
            payload: JSON.stringify({ action: 'refresh_lists' })
        }));
    }

    sendCategoryUpdate(blockKey, categoryId) {
        if (!this.connected || !categoryId) return;
        this.client.send(`/app/category.update.${categoryId}`, {}, JSON.stringify({
            categoryId,
            blockKey,
            payload: JSON.stringify({ action: 'refresh_items' })
        }));
    }

    disconnect() {
        this._unsubscribeCategory();
        if (this.client) {
            this.client.disconnect();
            this.connected = false;
        }
    }
}

// Общая логика главной страницы. Разметка (шаблон) живёт в entry-файлах:
// mainpage-pc.js и mainpage-mobile.js — там только skeleton вёрстки.

import { api } from '../shared/api.js';
import { WsClient } from '../shared/ws.js';
import { makeCheckListForm } from '../components/checkListForm.js';
import { makeCreateListForm } from '../components/createListForm.js';
import { makeEditListForm } from '../components/editListForm.js';

export function createWishlistApp(variant) {
    return {
        components: {
            CheckListForm: makeCheckListForm(variant),
            CreateListForm: makeCreateListForm(variant),
            EditListForm: makeEditListForm(variant)
        },
        data() {
            return {
                selectedListId: null,
                currentUserId: null,
                lists: [],
                ws: new WsClient(),
                wishlistItems: [],
                currentView: 'check', // check | create | edit
                editingList: null,
                togglingItems: {}
            };
        },
        computed: {
            selectedList() {
                return this.lists.find(list => list.id === this.selectedListId);
            },
            canEditDelete() {
                return this.selectedList &&
                       this.selectedList.user &&
                       this.selectedList.user.id === this.currentUserId;
            }
        },
        methods: {
            loadCurrentUser() {
                const id = api.readUserIdFromCookie();
                if (!id) {
                    window.location.href = '/';
                    return;
                }
                this.currentUserId = id;
            },
            async loadLists() {
                try {
                    this.lists = await api.loadLists();
                } catch (e) {
                    alert('Не удалось загрузить списки.');
                }
            },
            connectWebSocket() {
                this.ws.connect({
                    onGlobalUpdate: (update) => {
                        if (update.blockKey === 'lists-overview') {
                            this.loadLists();
                        }
                    }
                });
            },
            async loadListItems(listId) {
                try {
                    this.wishlistItems = await api.loadListItems(listId);
                } catch (_) {
                    alert('Ошибка загрузки подарков.');
                }
            },
            async toggleItem(itemId) {
                this.togglingItems[itemId] = true;
                try {
                    const status = await api.toggleItem(itemId);
                    if (status === 409) {
                        // Кто-то успел раньше — тихо показываем актуальное состояние
                        await this.loadListItems(this.selectedListId);
                        return;
                    }
                    if (status !== 200) {
                        throw new Error('Ошибка при изменении статуса');
                    }
                    await this.loadListItems(this.selectedListId);
                    this.ws.sendCategoryUpdate('items-refresh', this.selectedListId);
                } catch (err) {
                    alert(err.message);
                } finally {
                    this.togglingItems[itemId] = false;
                }
            },
            selectList(list) {
                this.selectedListId = list.id;
                this.currentView = 'check';

                this.ws.subscribeCategory(list.id, () => this.loadListItems(list.id));
                this.loadListItems(list.id);
            },
            async createList(listData) {
                try {
                    const createdList = await api.createList({
                        name: listData.name,
                        items: listData.gifts
                    });
                    alert('Список создан!');
                    await this.loadLists();
                    this.currentView = 'check';
                    this.selectList(createdList);
                    this.ws.sendGlobalUpdate();
                } catch (err) {
                    alert('Ошибка: ' + err.message);
                }
            },
            async updateList(listData) {
                try {
                    await api.updateList(listData.listId, {
                        name: listData.name,
                        items: listData.gifts
                    });
                    alert('Список успешно обновлён!');
                    await this.loadLists();
                    this.currentView = 'check';
                    this.selectedListId = listData.listId;
                    this.loadListItems(listData.listId);
                    this.ws.sendGlobalUpdate();
                    this.ws.sendCategoryUpdate('items-refresh', listData.listId);
                } catch (err) {
                    alert('Ошибка: ' + err.message);
                }
            },
            async deleteList(listId) {
                if (!confirm('Вы уверены, что хотите удалить этот список?')) return;

                try {
                    await api.deleteList(listId);
                    alert('Список удалён!');
                    this.selectedListId = null;
                    this.wishlistItems = [];
                    await this.loadLists();
                    this.ws.sendGlobalUpdate();
                } catch (e) {
                    alert('Ошибка удаления.');
                }
            },
            editList(list) {
                this.editingList = list;
                this.currentView = 'edit';
            },
            cancelEdit() {
                this.currentView = 'check';
                this.editingList = null;
            },
            startCreateList() {
                this.currentView = 'create';
                this.selectedListId = null;
                this.wishlistItems = [];
            },
            cancelCreate() {
                this.currentView = 'check';
            },
            logout() {
                api.logout();
            },
            handlePageUnload() {
                // Принудительный разрыв перед тем, как страница исчезнет
                this.ws.disconnect();
            }
        },
        mounted() {
            this.loadCurrentUser();
            this.loadLists();
            if (this.currentUserId) {
                this.connectWebSocket();
            }
            window.addEventListener('beforeunload', this.handlePageUnload);
        },
        beforeUnmount() {
            window.removeEventListener('beforeunload', this.handlePageUnload);
            this.ws.disconnect();
        }
    };
}

// Общая логика главной страницы. Разметка (шаблон) живёт в entry-файлах:
// mainpage-pc.js и mainpage-mobile.js — там только skeleton вёрстки.

import { api } from '../shared/api.js';
import { toast } from '../shared/toast.js';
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
                togglingItems: {},
                menuOpen: false,
                deleteArmed: false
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
                    toast('Не удалось загрузить списки.', 'error');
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
                    toast('Ошибка загрузки подарков.', 'error');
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
                    toast(err.message, 'error');
                } finally {
                    this.togglingItems[itemId] = false;
                }
            },
            selectList(list) {
                this.selectedListId = list.id;
                this.currentView = 'check';

                this.ws.subscribeCategory(list.id, () => this.loadListItems(list.id));
                this.loadListItems(list.id);
                this.menuOpen = false;
                this.deleteArmed = false;
            },
            async createList(listData) {
                try {
                    const createdList = await api.createList({
                        name: listData.name,
                        items: listData.gifts
                    });
                    toast('Список создан!', 'success');
                    await this.loadLists();
                    this.currentView = 'check';
                    this.selectList(createdList);
                    this.ws.sendGlobalUpdate();
                } catch (err) {
                    toast('Ошибка: ' + err.message, 'error');
                }
            },
            async updateList(listData) {
                try {
                    await api.updateList(listData.listId, {
                        name: listData.name,
                        items: listData.gifts
                    });
                    toast('Список успешно обновлён!', 'success');
                    await this.loadLists();
                    this.currentView = 'check';
                    this.selectedListId = listData.listId;
                    this.loadListItems(listData.listId);
                    this.ws.sendGlobalUpdate();
                    this.ws.sendCategoryUpdate('items-refresh', listData.listId);
                } catch (err) {
                    toast('Ошибка: ' + err.message, 'error');
                }
            },
            async requestDelete() {
                if (!this.deleteArmed) {
                    this.deleteArmed = true;
                    toast('Нажмите ещё раз, чтобы удалить список', 'error');
                    setTimeout(() => { this.deleteArmed = false; }, 5000);
                    return;
                }
                this.deleteArmed = false;

                let removed = true;
                try {
                    await api.deleteList(this.editingList.id);
                } catch (e) {
                    // Список могли уже удалить (второе нажатие, другая вкладка) —
                    // это не поломка, считаем удалённым. Реальная ошибка — красный тост.
                    if (!/404|500|not found/i.test(e.message)) {
                        removed = false;
                        toast('Не удалось удалить список: ' + e.message, 'error');
                    }
                }

                if (removed) toast('Список удалён!', 'success');
                // В любом случае закрываем редактирование этого списка
                this.currentView = 'check';
                this.editingList = null;
                this.selectedListId = null;
                this.wishlistItems = [];
                await this.loadLists();
                this.ws.sendGlobalUpdate();
            },
            editList(list) {
                this.editingList = list;
                this.currentView = 'edit';
                this.deleteArmed = false;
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
            toggleMenu() {
                this.menuOpen = !this.menuOpen;
            },
            closeMenu() {
                this.menuOpen = false;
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

// Точка входа PC-версии: общая логика + PC-скелет.

import { createWishlistApp } from './mainpage.js';

const app = createWishlistApp('pc');
app.template = `
        <div class="container">
            <aside class="sidebar left">
                <h2>Wish листы</h2>
                <ul class="user-items">
                    <li v-if="lists.length === 0"><em>Списков пока нет</em></li>
                    <li v-for="list in lists"
                        :key="list.id"
                        :class="{ selected: list.id === selectedListId }"
                        @click="selectList(list)">
                        {{ list.name }}
                    </li>
                </ul>
            </aside>

            <main class="main-content">
                <CheckListForm
                    v-if="currentView === 'check'"
                    :selected-list="selectedList"
                    :wishlist-items="wishlistItems"
                    :toggling-items="togglingItems"
                    @toggle-item="toggleItem"
                />
                <CreateListForm
                    v-else-if="currentView === 'create'"
                    @create-list="createList"
                    @cancel-create="cancelCreate"
                />
                <EditListForm
                    v-else-if="currentView === 'edit'"
                    :editing-list="editingList"
                    @update-list="updateList"
                    @cancel-edit="cancelEdit"
                />
            </main>

            <aside class="sidebar right">
                <div style="display: flex; flex-direction: column; height: 100%;">
                    <div style="flex: 1;">
                        <button @click="startCreateList">Создать свой лист</button>

                        <div v-if="canEditDelete && selectedList && currentView === 'check'">
                            <button @click="editList(selectedList)" class="btn-edit">Редактировать список</button>
                            <button @click="deleteList(selectedList.id)" class="btn-delete">Удалить список</button>
                        </div>
                    </div>

                    <div style="margin-top: auto;">
                        <form @submit.prevent="logout">
                            <button type="submit" style="background: #f44336;">Выйти</button>
                        </form>
                    </div>
                </div>
            </aside>
        </div>
    `;

Vue.createApp(app).mount('#app');

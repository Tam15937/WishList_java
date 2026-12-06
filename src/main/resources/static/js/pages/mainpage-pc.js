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
                    @delete-list="requestDelete"
                />
            </main>

            <aside class="sidebar right">
                <div class="sidebar-right-container">
                    <div class="sidebar-right-top">
                        <button @click="startCreateList">Создать свой лист</button>

                        <div v-if="canEditDelete && selectedList && currentView === 'check'">
                            <button @click="editList(selectedList)" class="btn-edit">Редактировать список</button>
                        </div>

                        <div v-if="canEditDelete && currentView === 'edit' && editingList">
                            <button @click="requestDelete" class="btn-delete">Удалить список</button>
                        </div>
                    </div>

                    <div class="sidebar-right-bottom">
                        <form @submit.prevent="logout">
                            <button type="submit" class="btn-quiet">Выйти</button>
                        </form>
                    </div>
                </div>
            </aside>
        </div>
    `;

Vue.createApp(app).mount('#app');

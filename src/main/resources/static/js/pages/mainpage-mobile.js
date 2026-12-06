// Точка входа мобильной версии: общая логика + mobile-скелет.

import { createWishlistApp } from './mainpage.js';

const app = createWishlistApp('mobile');
app.template = `
        <div class="container">
            <aside class="sidebar left">
                <h2>Wish листы</h2>
                <ul class="user-items">
                    <li v-if="lists.length === 0"><em>Списков нет</em></li>
                    <li v-for="list in lists"
                        :key="list.id"
                        :class="{ selected: list.id === selectedListId }"
                        @click="selectList(list)">
                        {{ list.name }}
                    </li>
                </ul>
            </aside>

            <div class="right-column">
                <div class="right-buttons">
                    <button @click="logout" id="logoutBtn">Выйти</button>
                    <button @click="startCreateList" id="createListBtn">Создать свой лист</button>
                </div>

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

                    <div id="deleteSection" v-if="canEditDelete && selectedList && currentView === 'check'">
                        <button @click="editList(selectedList)" class="btn-edit">Редактировать список</button>
                        <button @click="deleteList(selectedList.id)" class="btn-delete">Удалить список</button>
                    </div>
                </main>
            </div>
        </div>
    `;

Vue.createApp(app).mount('#app');

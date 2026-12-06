// Точка входа мобильной версии: общая логика + mobile-скелет
// с липкой шапкой и выдвижным меню (drawer).

import { createWishlistApp } from './mainpage.js';

const app = createWishlistApp('mobile');
app.template = `
        <div class="mobile-shell">
            <header class="mobile-header">
                <button class="hamburger" @click="toggleMenu" aria-label="Меню">&#9776;</button>
                <h1 class="mobile-title">Wishlist Hub</h1>
            </header>

            <div class="drawer-backdrop" v-show="menuOpen" @click="closeMenu"></div>

            <aside class="drawer" :class="{ open: menuOpen }">
                <div class="drawer-header">
                    <h2>Wish листы</h2>
                    <button class="drawer-close" @click="closeMenu" aria-label="Закрыть">&#10005;</button>
                </div>

                <ul class="user-items">
                    <li v-if="lists.length === 0"><em>Списков нет</em></li>
                    <li v-for="list in lists"
                        :key="list.id"
                        :class="{ selected: list.id === selectedListId }"
                        @click="selectList(list)">
                        {{ list.name }}
                    </li>
                </ul>

                <div class="drawer-actions">
                    <button @click="startCreateList(); closeMenu()" class="btn-primary">Создать свой лист</button>
                </div>

                <div class="drawer-logout">
                    <button @click="logout" class="btn-quiet">Выйти</button>
                </div>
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

            <div class="list-actions" v-if="canEditDelete && selectedList && currentView === 'check'">
                <button @click="editList(selectedList)" class="btn-edit">Редактировать список</button>
            </div>
        </div>
    `;

Vue.createApp(app).mount('#app');

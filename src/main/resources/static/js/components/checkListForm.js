// Просмотр списка: PC и mobile — разная разметка строки подарка,
// логика одна. Вариант задаётся пропом variant ('pc' | 'mobile').

export function makeCheckListForm(variant) {
    return {
        props: ['selectedList', 'wishlistItems', 'togglingItems'],
        emits: ['toggle-item'],
        methods: {
            toggleItem(itemId) {
                this.$emit('toggle-item', itemId);
            },
            isValidLink(link) {
                return link && /^https?:\/\//i.test(link.trim());
            }
        },
        template: variant === 'pc' ? `
        <div class="wishlist-content">
            <div v-if="selectedList">
                <h2>Wishlist: {{ selectedList.name }}</h2>
                <ul class="wishlist-items">
                    <li v-for="item in wishlistItems"
                        :key="item.id"
                        class="wishlist-item"
                        :class="{ 'my-taken-item': item.isMine }">
                        <label class="item-label">
                            <input type="checkbox"
                                   :checked="item.taken"
                                   :disabled="togglingItems[item.id]"
                                   @click.prevent="toggleItem(item.id)" />

                            <span :class="{ taken: item.taken }">{{ item.name }}</span>

                            <a v-if="isValidLink(item.link)"
                               :href="item.link"
                               target="_blank"
                               rel="noopener noreferrer"
                               class="item-link">
                                ссылка
                            </a>

                            <span v-if="togglingItems[item.id]" class="item-loading">&#9203;</span>
                        </label>
                    </li>
                </ul>
            </div>
            <p v-else>Выберите пользователя слева, чтобы увидеть его wishlist.</p>
        </div>
    ` : `
        <div id="wishlistContent">
            <div v-if="selectedList">
                <h2>Wishlist: {{ selectedList.name }}</h2>
                <ul>
                    <li v-for="item in wishlistItems"
                        :key="item.id"
                        class="wishlist-item"
                        :class="{ 'my-taken-item': item.isMine }">
                        <label class="item-label">
                            <input type="checkbox"
                                   :checked="item.taken"
                                   :disabled="togglingItems[item.id]"
                                   @click.prevent="toggleItem(item.id)" />
                            <span :class="{ taken: item.taken }">{{ item.name }}</span>
                        </label>
                        <a v-if="isValidLink(item.link)"
                           :href="item.link"
                           target="_blank"
                           rel="noopener noreferrer"
                           class="item-link">
                            ссылка
                        </a>
                    </li>
                </ul>
            </div>
            <p v-else>Выберите пользователя слева, чтобы увидеть его wishlist.</p>
        </div>
    `
    };
}

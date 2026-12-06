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
                    <li v-for="item in wishlistItems" :key="item.id" class="wishlist-item" :class="{ 'my-taken-item': item.isMine }">
                        <div style="display: flex; align-items: center; flex-grow: 1;">
                            <input type="checkbox"
                                   :checked="item.taken"
                                   :disabled="togglingItems[item.id]"
                                   @click.prevent="toggleItem(item.id)"
                                   style="margin-right: 12px;" />

                            <span :class="{ taken: item.taken }" style="flex-grow: 1; margin-left: 8px;">
                                {{ item.name }}
                            </span>

                            <a v-if="isValidLink(item.link)"
                               :href="item.link"
                               target="_blank"
                               rel="noopener noreferrer"
                               style="margin-left: 12px; padding: 2px 6px; border: 1px solid #2196f3; border-radius: 3px; font-size: 0.9em; color: #2196f3; text-decoration: none;">
                                ссылка
                            </a>
                        </div>
                        <span v-if="togglingItems[item.id]"
                              style="display: inline-block; width: 20px; text-align: center; font-size: 0.8em; color: #2196f3;">
                            ⏳
                        </span>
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
                    <li v-for="item in wishlistItems" :key="item.id" :class="{ 'my-taken-item': item.isMine }">
                        <label style="display: flex; align-items: center;">
                            <input type="checkbox"
                                   :checked="item.taken"
                                   :disabled="togglingItems[item.id]"
                                   @click.prevent="toggleItem(item.id)"
                                   style="transform: scale(1.4); margin-right: 10px;" />
                            <span :class="{ taken: item.taken }">{{ item.name }}</span>
                        </label>
                        <div v-if="isValidLink(item.link)" style="margin-left: 30px; margin-top: 4px;">
                            <a :href="item.link"
                               target="_blank"
                               rel="noopener noreferrer"
                               style="padding: 4px 8px; border: 1px solid #2196f3;
                                      border-radius: 4px; font-size: 0.9em; color: #2196f3;
                                      text-decoration: none; display: inline-block;">
                                ссылка
                            </a>
                        </div>
                    </li>
                </ul>
            </div>
            <p v-else>Выберите пользователя слева, чтобы увидеть его wishlist.</p>
        </div>
    `
    };
}

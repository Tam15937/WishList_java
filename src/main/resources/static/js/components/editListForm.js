// Форма редактирования списка: логика общая, разметка — по варианту ('pc' | 'mobile').

import { api } from '../shared/api.js';
import { toast } from '../shared/toast.js';

export function makeEditListForm(variant) {
    return {
        props: ['editingList'],
        emits: ['update-list', 'cancel-edit', 'delete-list'],
        data() {
            return {
                newListName: '',
                gifts: [{ name: '', link: '' }]
            };
        },
        methods: {
            addGiftInput() {
                this.gifts.push({ name: '', link: '' });
            },
            removeGift(index) {
                if (this.gifts.length > 1) this.gifts.splice(index, 1);
            },
            validateGifts() {
                for (const gift of this.gifts) {
                    if (gift.link && !/^https?:\/\//i.test(gift.link.trim())) {
                        toast('Ссылка должна начинаться с http:// или https://', 'error');
                        return false;
                    }
                }
                return true;
            },
            submitForm() {
                const listName = this.newListName.trim();
                if (!listName) {
                    toast('Введите название списка!', 'error');
                    return;
                }

                const validGifts = this.gifts
                    .filter(gift => gift.name.trim())
                    .map(gift => ({
                        name: gift.name.trim(),
                        link: gift.link.trim()
                    }));

                if (validGifts.length === 0) {
                    toast('Добавьте хотя бы один подарок!', 'error');
                    return;
                }
                if (!this.validateGifts()) return;

                this.$emit('update-list', {
                    listId: this.editingList.id,
                    name: listName,
                    gifts: validGifts
                });
            },
            cancelEdit() {
                this.$emit('cancel-edit');
            },
            async loadListItems() {
                try {
                    const items = await api.loadListItems(this.editingList.id);
                    this.gifts = items.map(item => ({
                        name: item.name,
                        link: item.link || ''
                    }));
                    if (this.gifts.length === 0) this.gifts = [{ name: '', link: '' }];
                } catch (_) {
                    toast('Ошибка загрузки подарков', 'error');
                }
            }
        },
        mounted() {
            this.newListName = this.editingList.name;
            this.loadListItems();
        },
        template: variant === 'pc' ? `
        <div class="wishlist-content">
            <form class="list-form" @submit.prevent="submitForm">
                <input type="text" v-model="newListName" placeholder="Название списка" maxlength="30" required />
                <div class="gifts-container">
                    <div v-for="(gift, index) in gifts" :key="index" class="gift-block">
                        <input type="text" v-model="gift.name" :placeholder="'Подарок ' + (index + 1)" maxlength="40" class="gift-input" />
                        <input type="text" v-model="gift.link" placeholder="Ссылка (опционально)" class="gift-input" />
                        <button type="button" @click="removeGift(index)" class="remove-gift" v-if="gifts.length > 1">×</button>
                    </div>
                </div>
                <button type="button" @click="addGiftInput" class="add-gift-btn">Добавить подарок</button>
                <div class="form-actions">
                    <button type="submit" class="save-list-btn">Сохранить изменения</button>
                    <button type="button" @click="cancelEdit" class="cancel-btn">Отмена</button>
                </div>
            </form>
        </div>
    ` : `
        <form id="editListForm" @submit.prevent="submitForm">
            <label class="field-label" for="editListNameInput">Название списка</label>
            <input id="editListNameInput" type="text" v-model="newListName" placeholder="Название списка" maxlength="30" required />

            <div class="section-label">Подарки</div>
            <div id="giftsContainer">
                <div v-for="(gift, index) in gifts" :key="index" class="gift-block">
                    <input type="text" v-model="gift.name" :placeholder="'Подарок ' + (index + 1)" maxlength="40" class="giftInputName" />
                    <input type="text" v-model="gift.link" placeholder="Ссылка (опционально)" class="giftInputLink" />
                    <button type="button" @click="removeGift(index)" class="remove-gift" v-if="gifts.length > 1">×</button>
                </div>
            </div>

            <button type="button" class="addGiftBtn" @click="addGiftInput">Добавить подарок</button>
            <button type="submit" class="saveListBtn">Сохранить изменения</button>
            <button type="button" @click="cancelEdit" class="cancel-btn">Отмена</button>
            <button type="button" @click="$emit('delete-list')" class="btn-delete">Удалить список</button>
        </form>
    `
        };
}

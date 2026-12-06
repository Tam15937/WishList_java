// Форма входа. Запросы — через общий api.js.

import { api } from '../shared/api.js';

export const LoginForm = {
    emits: ['registration-success'],
    data() {
        return {
            username: '',
            password: '',
            passwordVisible: false,
            loading: false,
            error: ''
        }
    },
    methods: {
        async login() {
            if (!this.username.trim() || !this.password.trim()) {
                this.error = 'Заполните все поля';
                return;
            }

            this.loading = true;
            this.error = '';

            try {
                await api.login({
                    name: this.username.trim(),
                    password: this.password.trim()
                });
                window.location.href = '/';
            } catch (err) {
                this.error = err.message || 'Ошибка входа. Проверьте имя пользователя и пароль.';
            } finally {
                this.loading = false;
            }
        }
    },
    mounted() {
        this.$nextTick(() => {
            const usernameInput = this.$el.querySelector('input[type="text"]');
            if (usernameInput) {
                usernameInput.focus();
            }
        });
    },
    template: `
        <form id="loginForm" @submit.prevent="login">
            <h2>Вход в систему</h2>
            <input type="text" v-model="username" @input="username = username.replace(/[^a-zA-Z0-9а-яА-я]/g, '')" placeholder="Имя пользователя" required>
            <div class="password-wrapper">
                <input :type="passwordVisible ? 'text' : 'password'" v-model="password" placeholder="Пароль" required>
                <button type="button" class="toggle-password" @click="passwordVisible = !passwordVisible" @mousedown.prevent tabindex="-1">
                    <span v-if="passwordVisible" class="status-dot">🟢</span>
                    <span v-else class="status-dot">🔴</span>
                </button>
            </div>
            <button type="submit" :disabled="loading">
                <span v-if="!loading">Войти</span>
                <span v-else>Вход...</span>
            </button>
            <div id="errorMsg" class="error-msg" v-if="error">{{ error }}</div>
        </form>
    `
};

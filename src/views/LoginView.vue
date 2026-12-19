<template>
  <div class="wrapper">
    <BaseHeader :show-nav="false" />
    <div class="container-login">
      <div class="modal">
        <div class="modal__block">
          <div class="modal__ttl">
            <h2>Вход</h2>
          </div>
          <form class="modal__form-login" @submit.prevent="handleLogin">
            <div class="input-wrapper">
              <input
                v-model="login"
                @input="clearErrors"
                :class="{ _error: errors.login, _filled: login.trim() }"
                class="modal__input"
                type="email"
                placeholder="Эл. почта"
              />
              <div v-if="errors.login" class="error-overlay">
                <span class="ghost-text">{{ login || 'Эл. почта' }}</span>
                <span class="error-star">*</span>
              </div>
            </div>
            <div class="input-wrapper">
              <input
                v-model="password"
                @input="clearErrors"
                :class="{ _error: errors.password, _filled: password.trim() }"
                class="modal__input"
                type="password"
                placeholder="Пароль"
              />
              <div v-if="errors.password" class="error-overlay">
                <span class="ghost-text">{{ '•'.repeat(password.length) || 'Пароль' }}</span>
                <span class="error-star">*</span>
              </div>
            </div>
            <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
            <button class="modal__btn-enter" type="submit" :disabled="Boolean(errorMessage)">
              Войти
            </button>
            <div class="modal__form-group">
              <p>Нужно зарегистрироваться?</p>
              <RouterLink to="/register">Регистрируйтесь здесь</RouterLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loginUser } from '@/services/auth.js'
import BaseHeader from '../components/BaseHeader.vue'

const errors = ref({ login: false, password: false })
const login = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)
const router = useRouter()

function clearErrors() {
  errorMessage.value = ''
  errors.value = { login: false, password: false }
}

async function handleLogin() {
  errors.value.login = !login.value.trim()
  errors.value.password = !password.value.trim()
  if (errors.value.login || errors.value.password) {
    errorMessage.value =
      'Упс! Введенные вами данные некорректны. Введите данные корректно и повторите попытку.'
    return
  }

  isLoading.value = true
  try {
    const user = await loginUser({
      login: login.value.trim(),
      password: password.value.trim(),
    })
    localStorage.setItem('user', JSON.stringify(user))
    router.push('/')
  } catch (error) {
    errors.value = { login: true, password: true }
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  min-height: 100vh;
  background-color: #f4f5f6;
  font-family: 'Montserrat', sans-serif;
}

.container-login,
.container-register {
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal {
  width: 100%;
  max-width: 379px;
  background: #ffffff;
  border-radius: 30px;
  box-shadow: 0px 20px 67px -12px rgba(0, 0, 0, 0.13);
  padding: 32px;
}

.modal__block {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.modal__ttl h2 {
  font-weight: 700;
  font-size: 24px;
  line-height: 100%;
  text-align: center;
  color: #000000;
  margin: 0;
}

.modal__form-login {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.input-wrapper {
  position: relative;
}
.modal__input {
  width: 100%;
  height: 39px;
  padding: 10px 12px;
  border: 0.5px solid #999999;
  border-radius: 6px;
  background-color: #ffffff;
  color: #000000;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 400;
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s ease;

  &::placeholder {
    color: #999999;
  }

  &:focus {
    border: 0.5px solid #7334ea;
    background-color: #f1ebfd;
  }
  &._filled {
    border: 0.5px solid #7334ea;
    background-color: #f1ebfd;
  }
  &._error {
    border: 0.7px solid #f84d4d;
    background-color: #ffebeb;
  }
}

.modal__btn-enter,
.modal__btn-register-ent {
  width: 100%;
  height: 39px;
  margin-top: 12px;
  background: #7334ea;
  border-radius: 6px;
  border: none;
  color: #ffffff;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover:not(:disabled) {
    background-color: #5e24cc;
  }

  &:disabled {
    background-color: #999999;
    cursor: not-allowed;
  }
}

.modal__form-group {
  margin-top: 12px;
  text-align: center;

  p,
  a {
    color: #999999;
    font-size: 12px;
    line-height: 150%;
    margin: 0;
  }

  a {
    text-decoration: underline;
    cursor: pointer;

    &:hover {
      color: #7334ea;
    }
  }
}
.error-overlay {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 2px;
  pointer-events: none;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1;
}

.ghost-text {
  color: transparent;
  white-space: pre;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 400;
}

.error-star {
  color: #f84d4d;
  font-size: 12px;
  font-weight: 600;
}
.error-text {
  color: #f84d4d;
  font-size: 12px;
  line-height: 150%;
  text-align: center;
  margin: 0;
}
</style>

<script setup>
import { RouterLink } from 'vue-router'
defineProps({
  showNav: {
    type: Boolean,
    default: true,
  },
})

function logout() {
  localStorage.removeItem('user')
}
</script>
<template>
  <header class="header">
    <div class="container">
      <div class="header__block">
        <div class="header__logo">
          <RouterLink to="/" class="header__logo">
            <img src="../assets/logo.svg" alt="Skypro.Wallet" />
          </RouterLink>
        </div>
        <nav v-if="showNav" class="header__nav">
          <RouterLink to="/" class="header__link" active-class="header__link--active"
            >Мои расходы</RouterLink
          >

          <RouterLink to="/analytics" class="header__link" active-class="header__link--active"
            >Анализ расходов</RouterLink
          >
        </nav>
        <RouterLink v-if="showNav" to="/login" class="header__exit _hover" @click="logout">
          Выйти
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.header {
  width: 100%;
  margin: 0 auto;
  background-color: #ffffff;
}
.container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 0 24px;
}
.header__block {
  height: 70px;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  position: relative;
  top: 0;
  left: 0;
  padding: 0;
}
.header__logo img {
  width: 144px;
  height: auto;
  display: block;
}

.header__nav {
  display: flex;
  gap: 48px;
}
.header__link {
  font-size: 14px;
  font-weight: 400;
  color: #000000;
  text-decoration: none;
  padding-bottom: 4px;
  border-bottom: 1.5px solid transparent;
  transition: color 0.2s ease;

  &:hover {
    color: #7334ea;
  }

  &--active {
    color: #7334ea;
    font-weight: 600;
    border-bottom-color: #7334ea;
  }
}
.header__exit {
  font-family: 'Montserrat', sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 170%;
  color: #000000;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #7334ea;
  }
}
</style>

<template>
  <div class="wrapper">
    <BaseHeader />
    <main class="main">
      <h1>Мои расходы</h1>
    </main>
  </div>
</template>

<script setup>
import BaseHeader from '../components/BaseHeader.vue'
defineProps({
  showNav: {
    type: Boolean,
    default: true,
  },
})
</script>

<style lang="scss" scoped></style>

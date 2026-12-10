<template>
  <div class="wrapper">
    <BaseHeader />
    <main class="main">
      <div class="container">
        <h1 class="page-title">Мои расходы</h1>
        <div class="expenses">
          <section class="card table-card">
            <h2 class="card-title">Таблица расходов</h2>

            <div class="table-wrapper">
              <table class="expenses-table">
                <thead>
                  <tr>
                    <th>Описание</th>
                    <th>Категория</th>
                    <th>Дата</th>
                    <th>Сумма</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in expenses" :key="item.id">
                    <td>{{ item.description }}</td>
                    <td>{{ item.category }}</td>
                    <td>{{ item.date }}</td>
                    <td>{{ item.amount }} ₽</td>
                    <td class="action-cell">
                      <button type="button" class="delete-btn" @click="deleteExpense(item.id)">
                        <img src="../assets/bag.svg" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <section class="card form-card">
            <h2 class="card-title">Новый расход</h2>

            <form class="expense-form" @submit.prevent="addExpense">
              <div class="form-group">
                <label class="form-label"
                  >Описание <span v-if="errors.description" class="required-star">*</span></label
                >
                <input
                  v-model="description"
                  type="text"
                  class="form-input"
                  :class="{ _filled: description.trim(), _error: errors.description }"
                  placeholder="Введите описание"
                  @input="clearError('description')"
                />
              </div>

              <div class="form-group">
                <label class="form-label"
                  >Категория<span v-if="errors.category" class="required-star">*</span></label
                >
                <div class="categories-list">
                  <button
                    v-for="cat in categories"
                    :key="cat.name"
                    type="button"
                    class="category-chip"
                    :class="{ _active: selectedCategory === cat.name }"
                    @click="selectCategory(cat.name)"
                  >
                    <img :src="cat.icon" :alt="cat.name" class="category-icon" />
                    <span>{{ cat.name }}</span>
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label"
                  >Дата<span v-if="errors.date" class="required-star">*</span></label
                >
                <input
                  v-model="date"
                  type="text"
                  class="form-input"
                  :class="{ _filled: date.trim(), _error: errors.date }"
                  placeholder="Введите дату"
                  @input="clearError('date')"
                />
              </div>

              <div class="form-group">
                <label class="form-label"
                  >Сумма<span v-if="errors.amount" class="required-star">*</span></label
                >
                <input
                  v-model="amount"
                  type="number"
                  class="form-input"
                  :class="{ _filled: amount, _error: errors.amount }"
                  placeholder="Введите сумму"
                  @input="clearError('amount')"
                />
              </div>

              <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

              <button type="submit" class="submit-btn" :disabled="hasError()">
                Добавить новый расход
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import BaseHeader from '../components/BaseHeader.vue'
import { ref } from 'vue'
defineProps({
  showNav: {
    type: Boolean,
    default: true,
  },
})
import foodIcon from '../assets/food.svg'
import carIcon from '../assets/car.svg'
import homeIcon from '../assets/home.svg'
import gameboyIcon from '../assets/gameboy.svg'
import teacherIcon from '../assets/teacher.svg'
import otherIcon from '../assets/other.svg'
const categories = [
  { name: 'Еда', icon: foodIcon },
  { name: 'Транспорт', icon: carIcon },
  { name: 'Жилье', icon: homeIcon },
  { name: 'Развлечения', icon: gameboyIcon },
  { name: 'Образование', icon: teacherIcon },
  { name: 'Другое', icon: otherIcon },
]

const expenses = ref([
  { id: 1, description: 'Пятерочка', category: 'Еда', date: '03.07.2024', amount: 3500 },
  { id: 2, description: 'Яндекс Такси', category: 'Транспорт', date: '03.07.2024', amount: 730 },
  { id: 3, description: 'Аптека Вита', category: 'Другое', date: '03.07.2024', amount: 1200 },
  { id: 4, description: 'Бургер Кинг', category: 'Еда', date: '03.07.2024', amount: 950 },
  { id: 5, description: 'Деливери', category: 'Еда', date: '02.07.2024', amount: 1320 },
  { id: 6, description: 'Кофейня №1', category: 'Еда', date: '02.07.2024', amount: 400 },
  { id: 7, description: 'Бильярд', category: 'Развлечения', date: '29.06.2024', amount: 600 },
  { id: 8, description: 'Перекресток', category: 'Еда', date: '29.06.2024', amount: 2360 },
  { id: 9, description: 'Лукойл', category: 'Транспорт', date: '29.06.2024', amount: 1000 },
  { id: 10, description: 'Летуаль', category: 'Другое', date: '29.06.2024', amount: 4300 },
  { id: 11, description: 'Яндекс Такси', category: 'Транспорт', date: '28.06.2024', amount: 320 },
  { id: 12, description: 'Перекресток', category: 'Еда', date: '28.06.2024', amount: 1360 },
  { id: 13, description: 'Деливери', category: 'Еда', date: '28.06.2024', amount: 2320 },
  { id: 14, description: 'Вкусвилл', category: 'Еда', date: '27.06.2024', amount: 1220 },
  { id: 15, description: 'Кофейня №1', category: 'Еда', date: '27.07.2024', amount: 920 },
  { id: 16, description: 'Вкусвилл', category: 'Еда', date: '26.06.2024', amount: 840 },
  { id: 17, description: 'Кофейня №1', category: 'Еда', date: '26.07.2024', amount: 920 },
])

const description = ref('')
const selectedCategory = ref('')
const date = ref('')
const amount = ref('')

const errors = ref({
  description: false,
  category: false,
  date: false,
  amount: false,
})
const hasError = () =>
  errors.value.description || errors.value.category || errors.value.date || errors.value.amount
function clearError(field) {
  errors.value[field] = false
}

function addExpense() {
  errors.value.description = !description.value.trim()
  errors.value.category = !selectedCategory.value
  errors.value.date = !date.value.trim()
  errors.value.amount = !amount.value || Number(amount.value) <= 0
  if (hasError()) {
    return
  }
  expenses.value.unshift({
    id: Date.now(),
    description: description.value.trim(),
    category: selectedCategory.value,
    date: date.value.trim(),
    amount: Number(amount.value),
  })

  description.value = ''
  selectedCategory.value = ''
  date.value = ''
  amount.value = ''
}
function selectCategory(categoryName) {
  selectedCategory.value = categoryName
  clearError('category')
}
function deleteExpense(id) {
  expenses.value = expenses.value.filter((item) => item.id !== id)
}
</script>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  min-height: 100vh;
  background-color: #f4f5f6;
  font-family: 'Montserrat', sans-serif;
}

.container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 36px 24px 60px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #000000;
  margin-bottom: 32px;
}

.expenses {
  display: grid;
  grid-template-columns: 1fr 379px;
  gap: 32px;
  align-items: start;
}

.card {
  background-color: #ffffff;
  border-radius: 30px;
  box-shadow: 0px 20px 67px -12px rgba(0, 0, 0, 0.13);
  padding: 32px;
}

.card-title {
  font-size: 24px;
  font-weight: 700;
  color: #000000;
  margin-bottom: 24px;
}

.table-wrapper {
  width: 100%;
  max-height: 480px;
  overflow-y: auto;
}

.expenses-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;

  th {
    font-size: 12px;
    font-weight: 400;
    color: #999999;
    padding-bottom: 16px;
    border-bottom: 0.5px solid #999999;
    position: sticky;
    top: 0;
    background-color: #ffffff;
  }

  td {
    font-size: 12px;
    font-weight: 400;
    color: #000000;
    padding: 14px 8px 14px 0;
  }

  tbody tr:hover {
    background-color: #fafafa;
  }
}

.action-cell {
  text-align: right;
  width: 24px;
}

.delete-btn {
  background: none;
  border: none;
  color: #999999;
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;

  &:hover {
    color: #f84d4d;
  }
}

.expense-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-label {
  font-size: 16px;
  font-weight: 600;
  color: #000000;
}

.form-input {
  width: 100%;
  height: 39px;
  padding: 10px 12px;
  border: 0.5px solid #999999;
  border-radius: 6px;
  background-color: #ffffff;
  color: #000000;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  outline: none;
  transition: all 0.2s ease;

  &::placeholder {
    color: #999999;
  }

  &:focus,
  &._filled {
    border: 0.5px solid #7334ea;
    background-color: #f1ebfd;
  }
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  &[type='number'] {
    -moz-appearance: textfield;
  }
  &._error {
    border: 0.7px solid #f84d4d;
    background-color: #ffebeb;
  }
}

.categories-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 8px 20px;
  border-radius: 30px;
  border: none;
  background-color: #f4f5f6;
  color: #000000;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #e9e1fc;
  }

  &._active {
    background-color: #f1ebfd;
    color: #7334ea;
    font-weight: 600;
  }
}

.category-icon {
  width: 14px;
  height: 14px;
  display: block;
}

.submit-btn {
  width: 100%;
  height: 39px;
  background-color: #7334ea;
  border: none;
  border-radius: 6px;
  color: #ffffff;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #5e24cc;
  }

  &:disabled {
    background-color: #999999;
    cursor: not-allowed;
  }
}

.error-text {
  color: #f84d4d;
  font-size: 12px;
  margin: -12px 0 0;
}

@media (max-width: 960px) {
  .expenses-grid {
    grid-template-columns: 1fr;
  }
}
</style>

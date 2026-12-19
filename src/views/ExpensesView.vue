<template>
  <div class="wrapper">
    <BaseHeader />
    <main class="main">
      <div class="container">
        <h1 class="page-title">Мои расходы</h1>
        <div class="expenses">
          <section class="card table-card">
            <h2 class="card-title">Таблица расходов</h2>

            <p v-if="isLoading" class="status-text">Загрузка расходов...</p>
            <p v-else-if="expenses.length === 0" class="status-text">
              Расходов пока нет. Добавьте первый справа!
            </p>

            <div v-else class="table-wrapper">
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
                  <tr v-for="item in expenses" :key="item._id">
                    <td>{{ item.description }}</td>
                    <td>{{ categoryToRu[item.category] || item.category }}</td>
                    <td>{{ formatDisplayDate(item.date) }}</td>
                    <td>{{ item.sum }} ₽</td>
                    <td class="action-cell">
                      <button
                        type="button"
                        class="delete-btn"
                        title="Удалить расход"
                        @click="deleteExpense(item._id)"
                      >
                        <img :src="bagIcon" alt="Удалить" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="card form-card">
            <h2 class="card-title">Новый расход</h2>

            <form class="expense-form" novalidate @submit.prevent="addExpense">
              <div class="form-group">
                <label class="form-label">
                  Описание <span v-if="errors.description" class="required-star">*</span>
                </label>
                <input
                  v-model="description"
                  type="text"
                  class="form-input"
                  :class="{ _filled: description.trim(), _error: errors.description }"
                  placeholder="Введите описание (от 4 символов)"
                  @input="clearError('description')"
                />
              </div>

              <div class="form-group">
                <label class="form-label">
                  Категория <span v-if="errors.category" class="required-star">*</span>
                </label>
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
                <label class="form-label">
                  Дата <span v-if="errors.date" class="required-star">*</span>
                </label>
                <input
                  v-model="date"
                  type="text"
                  class="form-input"
                  :class="{ _filled: date.trim(), _error: errors.date }"
                  placeholder="ДД.ММ.ГГГГ"
                  @input="clearError('date')"
                />
              </div>

              <div class="form-group">
                <label class="form-label">
                  Сумма <span v-if="errors.amount" class="required-star">*</span>
                </label>
                <input
                  v-model="amount"
                  type="number"
                  step="0.01"
                  class="form-input"
                  :class="{ _filled: amount, _error: errors.amount }"
                  placeholder="Введите сумму"
                  @input="clearError('amount')"
                />
              </div>

              <p v-if="serverError" class="error-text">{{ serverError }}</p>

              <button type="submit" class="submit-btn" :disabled="hasError() || isSubmitting">
                {{ isSubmitting ? 'Добавление...' : 'Добавить новый расход' }}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import BaseHeader from '../components/BaseHeader.vue'
import { getTransactions, addTransaction, deleteTransaction } from '../services/transactions.js'
import foodIcon from '../assets/food.svg'
import carIcon from '../assets/car.svg'
import homeIcon from '../assets/home.svg'
import gameboyIcon from '../assets/gameboy.svg'
import teacherIcon from '../assets/teacher.svg'
import otherIcon from '../assets/other.svg'
import bagIcon from '../assets/bag.svg'

const categories = [
  { name: 'Еда', key: 'food', icon: foodIcon },
  { name: 'Транспорт', key: 'transport', icon: carIcon },
  { name: 'Жилье', key: 'housing', icon: homeIcon },
  { name: 'Развлечения', key: 'joy', icon: gameboyIcon },
  { name: 'Образование', key: 'education', icon: teacherIcon },
  { name: 'Другое', key: 'others', icon: otherIcon },
]

const categoryToRu = {
  food: 'Еда',
  transport: 'Транспорт',
  housing: 'Жилье',
  joy: 'Развлечения',
  education: 'Образование',
  others: 'Другое',
}

const expenses = ref([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const serverError = ref('')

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

function getToken() {
  const user = JSON.parse(localStorage.getItem('user'))
  return user?.token || ''
}

onMounted(async () => {
  isLoading.value = true
  serverError.value = ''
  try {
    expenses.value = await getTransactions(getToken())
  } catch (error) {
    serverError.value = error.message
  } finally {
    isLoading.value = false
  }
})

const hasError = () =>
  errors.value.description || errors.value.category || errors.value.date || errors.value.amount

function clearError(field) {
  errors.value[field] = false
  serverError.value = ''
}

function selectCategory(categoryName) {
  selectedCategory.value = categoryName
  clearError('category')
}

function isValidDate(dateString) {
  const regex = /^(\d{2})\.(\d{2})\.(\d{4})$/
  const match = dateString.trim().match(regex)
  if (!match) return false

  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])

  if (month < 1 || month > 12 || day < 1) return false

  const dateObj = new Date(year, month - 1, day)
  return (
    dateObj.getFullYear() === year && dateObj.getMonth() === month - 1 && dateObj.getDate() === day
  )
}

function formatApiDate(dateString) {
  const [day, month, year] = dateString.trim().split('.')
  return `${Number(month)}-${Number(day)}-${year}`
}

function formatDisplayDate(isoDate) {
  const d = new Date(isoDate)
  if (Number.isNaN(d.getTime())) return isoDate
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

async function addExpense() {
  const parsedAmount = Number(String(amount.value).replace(',', '.'))

  errors.value.description = description.value.trim().length < 4
  errors.value.category = !selectedCategory.value
  errors.value.date = !isValidDate(date.value)
  errors.value.amount = !amount.value || Number.isNaN(parsedAmount) || parsedAmount <= 0

  if (hasError()) {
    return
  }

  const categoryObj = categories.find((c) => c.name === selectedCategory.value)

  isSubmitting.value = true
  serverError.value = ''
  try {
    await addTransaction(getToken(), {
      description: description.value.trim(),
      sum: parsedAmount,
      category: categoryObj.key,
      date: formatApiDate(date.value),
    })
    expenses.value = await getTransactions(getToken())

    description.value = ''
    selectedCategory.value = ''
    date.value = ''
    amount.value = ''
  } catch (error) {
    serverError.value = error.message
  } finally {
    isSubmitting.value = false
  }
}

async function deleteExpense(id) {
  try {
    await deleteTransaction(getToken(), id)
    expenses.value = await getTransactions(getToken())
  } catch (error) {
    serverError.value = error.message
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
.status-text {
  font-size: 14px;
  color: #999999;
  margin-top: 16px;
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
    appearance: textfield;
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
  .expenses {
    grid-template-columns: 1fr;
  }
}
</style>

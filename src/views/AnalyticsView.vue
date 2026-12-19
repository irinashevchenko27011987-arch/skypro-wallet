<template>
  <div class="wrapper">
    <BaseHeader />
    <main class="main">
      <div class="container">
        <h1 class="page-title">Анализ расходов</h1>
        <div class="analytics">
          <section class="card calendar-card">
            <div class="calendar-header">
              <h2 class="card-title">Период</h2>
              <div class="weekdays-row">
                <span v-for="day in weekDays" :key="day" class="weekday">{{ day }}</span>
              </div>
            </div>

            <div class="calendar__scroll">
              <div v-for="month in calendarMonths" :key="month.title" class="calendar__month">
                <h3 class="calendar__month-title">{{ month.title }}</h3>
                <div class="calendar__cells">
                  <div
                    v-for="n in month.emptyStart"
                    :key="'empty-' + n"
                    class="calendar__cell"
                  ></div>
                  <div
                    v-for="day in month.days"
                    :key="day.id"
                    class="calendar__cell _cell-day"
                    :class="{ '_active-day': isDaySelected(day.id) }"
                    @click="selectDay(day.id)"
                  >
                    {{ day.num }}
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section class="card chart-card">
            <div class="summary-block">
              <div class="total-sum">{{ formatPrice(totalAmount) }} ₽</div>
              <p class="period-subtitle">{{ periodText }}</p>
            </div>

            <div class="chart-area">
              <div v-for="bar in chartData" :key="bar.name" class="bar-column">
                <span class="bar-value">{{ formatPrice(bar.amount) }} ₽</span>
                <div
                  class="bar-rect"
                  :style="{
                    height: getBarHeight(bar.amount),
                    backgroundColor: bar.color,
                  }"
                ></div>
                <span class="bar-label">{{ bar.name }}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseHeader from '../components/BaseHeader.vue'
import { getTransactionsByPeriod } from '../services/transactions.js'

const weekDays = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

const monthTitles = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

const monthGenitive = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

// Автоматическая генерация всех 12 месяцев указанного года
function generateYearCalendar(year) {
  return monthTitles.map((title, monthIndex) => {
    const daysCount = new Date(year, monthIndex + 1, 0).getDate()
    const firstDayWeek = new Date(year, monthIndex, 1).getDay()
    const emptyStart = firstDayWeek === 0 ? 6 : firstDayWeek - 1

    const monthStr = String(monthIndex + 1).padStart(2, '0')
    const days = Array.from({ length: daysCount }, (_, i) => {
      const dayNum = i + 1
      const dayStr = String(dayNum).padStart(2, '0')
      return {
        num: dayNum,
        id: `${year}-${monthStr}-${dayStr}`,
      }
    })

    return {
      title: `${title} ${year}`,
      emptyStart,
      days,
    }
  })
}

const calendarMonths = generateYearCalendar(2026)

// Выбранная дата по умолчанию
const startDate = ref('2026-12-19')
const endDate = ref('2026-12-19')

// Данные с сервера
const periodTransactions = ref([])
const isLoading = ref(false)
const serverError = ref('')

function getToken() {
  const user = JSON.parse(localStorage.getItem('user'))
  return user?.token || ''
}

// Перевод даты из '2026-12-19' в формат API '12-19-2026' (М-Д-ГГГГ)
function toApiPeriodDate(dayId) {
  const [year, month, day] = dayId.split('-')
  return `${Number(month)}-${Number(day)}-${year}`
}

// Запрос транзакций за выбранный период
async function fetchAnalytics() {
  isLoading.value = true
  serverError.value = ''
  try {
    periodTransactions.value = await getTransactionsByPeriod(getToken(), {
      start: toApiPeriodDate(startDate.value),
      end: toApiPeriodDate(endDate.value),
    })
  } catch (error) {
    serverError.value = error.message
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchAnalytics()
})

// Выбор одного дня или диапазона в календаре
function selectDay(dayId) {
  if (startDate.value === endDate.value && startDate.value !== dayId) {
    if (dayId > startDate.value) {
      endDate.value = dayId
    } else {
      endDate.value = startDate.value
      startDate.value = dayId
    }
  } else {
    startDate.value = dayId
    endDate.value = dayId
  }

  fetchAnalytics()
}

function isDaySelected(dayId) {
  return dayId >= startDate.value && dayId <= endDate.value
}

function formatReadableDate(dayId) {
  const [year, month, day] = dayId.split('-')
  const monthName = monthGenitive[Number(month) - 1] || ''
  return `${Number(day)} ${monthName} ${year}`
}

// Подсчёт сумм по категориям для графика
const chartData = computed(() => {
  const categoriesConfig = [
    { key: 'food', name: 'Еда', color: '#D9B6FF' },
    { key: 'transport', name: 'Транспорт', color: '#FFB53D' },
    { key: 'housing', name: 'Жилье', color: '#6EE4FE' },
    { key: 'joy', name: 'Развлечения', color: '#B0AEFF' },
    { key: 'education', name: 'Образование', color: '#BCEC30' },
    { key: 'others', name: 'Другое', color: '#FFB9B8' },
  ]

  return categoriesConfig.map((cat) => {
    const sum = periodTransactions.value
      .filter((item) => item.category === cat.key)
      .reduce((acc, item) => acc + Number(item.sum || 0), 0)

    return {
      name: cat.name,
      amount: sum,
      color: cat.color,
    }
  })
})

const totalAmount = computed(() => chartData.value.reduce((sum, item) => sum + item.amount, 0))

const maxAmount = computed(() => Math.max(...chartData.value.map((item) => item.amount), 1))

const periodText = computed(() => {
  if (startDate.value === endDate.value) {
    return `Расходы за ${formatReadableDate(startDate.value)}`
  }
  return `Расходы за ${formatReadableDate(startDate.value)} — ${formatReadableDate(endDate.value)}`
})

function formatPrice(value) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

function getBarHeight(amount) {
  if (amount === 0) return '4px'
  const percent = Math.round((amount / maxAmount.value) * 320)
  return `${Math.max(percent, 16)}px`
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

.analytics {
  display: grid;
  grid-template-columns: 379px 1fr;
  gap: 32px;
  align-items: stretch;
}

.card {
  height: 540px;
  background-color: #ffffff;
  border-radius: 30px;
  box-shadow: 0px 20px 67px -12px rgba(0, 0, 0, 0.13);
  padding: 32px;
}

.calendar-card {
  display: flex;
  flex-direction: column;
  padding: 32px 24px 16px;
  overflow: hidden;
}

.calendar-header {
  border-bottom: 0.5px solid #999999;
  padding-bottom: 12px;
  margin-bottom: 16px;
}

.card-title {
  font-size: 24px;
  font-weight: 700;
  color: #000000;
  margin-bottom: 24px;
}

.weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
}

.weekday {
  font-size: 12px;
  font-weight: 400;
  color: #999999;
}

.calendar__scroll {
  flex: 1;
  overflow-y: auto;
  padding-right: 6px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #d9d9d9;
    border-radius: 30px;
  }
}
.calendar__month {
  margin-bottom: 24px;
}
.calendar__month-title {
  font-size: 16px;
  font-weight: 600;
  color: #000000;
  margin-bottom: 12px;
}
.calendar__cells {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  justify-items: center;
}

.calendar__cell {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #000000;

  &._cell-day {
    background-color: #f4f5f6;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background-color: #e9e1fc;
    }
  }

  &._active-day {
    background-color: #f1ebfd;
    color: #7334ea;
    font-weight: 600;
  }
}

.chart-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.total-sum {
  font-size: 24px;
  font-weight: 700;
  color: #000000;
  margin-bottom: 8px;
}

.period-subtitle {
  font-size: 12px;
  font-weight: 400;
  color: #999999;
}

.chart-area {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 24px;
  align-items: end;
  padding-top: 32px;
}
.bar-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.bar-value {
  font-size: 16px;
  font-weight: 600;
  color: #000000;
  white-space: nowrap;
}
.bar-rect {
  width: 100%;
  max-width: 94px;
  border-radius: 12px;
  transition: height 0.3s ease;
}
.bar-label {
  font-size: 12px;
  font-weight: 400;
  color: #000000;
  text-align: center;
}
@media (max-width: 960px) {
  .analytics {
    grid-template-columns: 1fr;
  }
  .chart-area {
    gap: 12px;
  }
  .bar-value {
    font-size: 12px;
  }
}
</style>

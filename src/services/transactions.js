const API_URL = 'https://wedev-api.sky.pro/api/transactions'

export async function getTransactions(token, params = {}) {
  const searchParams = new URLSearchParams()
  if (params.sortBy) {
    searchParams.append('sortBy', params.sortBy)
  }
  if (params.filterBy) {
    searchParams.append('filterBy', params.filterBy)
  }

  const queryString = searchParams.toString()
  const url = queryString ? `${API_URL}?${queryString}` : API_URL

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Ошибка при получении данных')
  }
  return data
}
export async function addTransaction(token, { description, sum, category, date }) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ description, sum, category, date }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Ошибка при добавлении расхода')
  }
  return data
}

export async function deleteTransaction(token, id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Ошибка при удалении расхода')
  }
  return data
}
export async function getTransactionsByPeriod(token, { start, end }) {
  const response = await fetch(`${API_URL}/period`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ start, end }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Ошибка при загрузке аналитики')
  }
  return data
}

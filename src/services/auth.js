const API_URL = 'https://wedev-api.sky.pro/api/user'

export async function loginUser({ login, password }) {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    body: JSON.stringify({ login, password }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Произошла ошибка')
  }
  return data.user
}

export async function registerUser({ name, login, password }) {
  const response = await fetch(API_URL, {
    method: 'POST',
    body: JSON.stringify({ name, login, password }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Произошла ошибка')
  }
  return data.user
}

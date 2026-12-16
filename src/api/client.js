  import axios from 'axios'

  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

  const TOKEN_KEY = 'access_token'
  const REFRESH_KEY = 'refresh_token'

  export const tokens = {
    get access() { return localStorage.getItem(TOKEN_KEY) },
    get refresh() { return localStorage.getItem(REFRESH_KEY) },
    set({ access_token, refresh_token }) {
      localStorage.setItem(TOKEN_KEY, access_token)
      if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token)
    },
    clear() {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_KEY)
    },
  }

  export const api = axios.create({
    baseURL: API_URL,
  })

  // К каждому запросу добавляем токен, если он есть
  api.interceptors.request.use((config) => {
    const token = tokens.access
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // Флаг, чтобы не зациклить refresh при повторных 401
  let refreshPromise = null

  async function refreshTokens() {
    if (!refreshPromise) {
      refreshPromise = axios
        .post(`${API_URL}/users/refresh`, { refresh_token: tokens.refresh })
        .then(({ data }) => {
          tokens.set(data)
          return data.access_token
        })
        .finally(() => {
          refreshPromise = null
        })
    }
    return refreshPromise
  }

  // Единственный перехватчик ответов
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const original = error.config

      // не refresh и не логаут, и повтор ещё не делали
      const path = original?.url || ''
      const isAuthPath = path.includes('/users/refresh') || path.includes('/users/logout') || path.includes('/users/token')

      // Сохраняем оригинальное сообщение об ошибке
      let detail = error.response?.data?.detail || `Ошибка ${error.response?.status || 0}`
      
      if (
        error.response?.status === 401 &&
        tokens.refresh &&
        !original._retry &&
        !isAuthPath
      ) {
        original._retry = true
        try {
          await refreshTokens()
          return api(original) // повторяем запрос с новым токеном
        } catch {
          tokens.clear()
        }
      }

      // Возвращаем оригинальную ошибку с сохранением всех данных
      return Promise.reject({
        ...error,
        detail: detail
      })
    }
  )

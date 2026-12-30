import axios from 'axios'
import { DEMO } from '../lib/demo.js'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

if (DEMO) {
  api.defaults.adapter = (config) => import('../demo/adaptador.js').then((m) => m.adaptadorDemo(config))
}

let isRefreshing = false
let refreshQueue = []

function onRefreshed() {
  refreshQueue.forEach((cb) => cb())
  refreshQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const url = originalRequest?.url || ''
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout') ||
      url.includes('/auth/me')

    if (error.response?.status === 401 && !isAuthRoute && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push(() => {
            originalRequest._retry = true
            resolve(api(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        )
        onRefreshed()
        return api(originalRequest)
      } catch {
        refreshQueue = []
        if (window.location.pathname !== '/login') window.location.href = '/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Algo deu errado. Tente novamente.') {
  if (!error.response) return 'Não foi possível conectar ao servidor. Verifique se o backend esta rodando.'
  const detail = error.response.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length) {
    const field = detail[0].loc?.[detail[0].loc.length - 1]
    const labels = { email: 'E-mail', password: 'Senha', username: 'Nome de usuário' }
    return `${labels[field] || field || 'Campo'}: dados inválidos.`
  }
  return fallback
}

export default api

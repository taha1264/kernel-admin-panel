import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_URL
const TOKEN_KEY = 'accessToken'
const USER_KEY = 'userData'
const USER_ROLES = 'userRoles'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

export const clearAuth = () => {
  ;[localStorage, sessionStorage].forEach(s => {
    s.removeItem(TOKEN_KEY)
    s.removeItem(USER_KEY)
    s.removeItem(USER_ROLES)
  })
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': undefined }
})

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRedirecting = false

api.interceptors.response.use(
  res => res,
  error => {
    const isLoginCall = error.config?.url?.includes('/Sign/Login')

    if (error.response?.status === 401 && !isLoginCall && !isRedirecting) {
      isRedirecting = true
      clearAuth()
      toast.error('نشست شما منقضی شده، دوباره وارد شوید')
      setTimeout(() => (window.location.href = '/login'), 800)
    }
    return Promise.reject(error)
  }
)

export const loginRequest = async ({ email, password, remember }) => {
  const { data } = await api.post('/Sign/Login', {
    phoneOrGmail: email,
    password,
    rememberMe: !!remember
  })

  const token = data.token || data.accessToken || data.data?.token
  const user = data.user || data.data?.user || { email }
  const roles = data.roles || data.data?.roles

  if (!token) throw new Error('توکن در پاسخ سرور پیدا نشد')

  const storage = remember ? localStorage : sessionStorage
  clearAuth()
  storage.setItem(TOKEN_KEY, token)
  storage.setItem(USER_KEY, JSON.stringify(user))
  storage.setItem(USER_ROLES, roles)

  return { token, user }
}

export const logout = () => {
  clearAuth()
  window.location.href = '/login'
}

export const assertOk = (data, fallback) => {
  if (data && data.success === false) throw new Error(data.message || fallback)
  return data
}

export const getErrorMessage = err => {
  if (!err?.isAxiosError) return err?.message || 'خطای غیرمنتظره‌ای رخ داد'

  if (!err.response) {
    return err.code === 'ECONNABORTED' ? 'زمان درخواست تمام شد، دوباره تلاش کنید' : 'ارتباط با سرور برقرار نشد'
  }

  const { status, data } = err.response

  const serverMessage =
    typeof data?.message === 'string'
      ? data.message
      : Object.values(data?.errors || {})
          .flat()
          .join(' - ')
  if (serverMessage) return serverMessage

  const byStatus = {
    401: 'ایمیل/شماره یا رمز عبور اشتباه است',
    403: 'اجازه دسترسی ندارید',
    404: 'آدرس مورد نظر پیدا نشد',
    500: 'خطای داخلی سرور'
  }

  return byStatus[status] || 'خطایی رخ داد، دوباره تلاش کنید'
}

export default api

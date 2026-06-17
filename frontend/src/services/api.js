import axios from 'axios'

const instance = axios.create({
  baseURL: '/api'
})

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const api = {
  auth: {
    login: (username, password) => instance.post('/auth/login', { username, password }),
    register: (username, password, email) => instance.post('/auth/register', { username, password, email })
  },
  couponTypes: {
    getAll: () => instance.get('/coupon-types'),
    create: (data) => instance.post('/coupon-types', data),
    update: (id, data) => instance.put(`/coupon-types/${id}`, data),
    delete: (id) => instance.delete(`/coupon-types/${id}`)
  },
  rules: {
    getAll: () => instance.get('/rules'),
    create: (data) => instance.post('/rules', data),
    update: (id, data) => instance.put(`/rules/${id}`, data),
    delete: (id) => instance.delete(`/rules/${id}`)
  },
  coupons: {
    getAll: () => instance.get('/coupons'),
    getByUser: (userId) => instance.get(`/coupons/user/${userId}`),
    trigger: (data) => instance.post('/coupons/trigger', data),
    use: (code, orderAmount) => instance.post('/coupons/use', { code, orderAmount })
  },
  analytics: {
    get: () => instance.get('/analytics')
  }
}

export default api

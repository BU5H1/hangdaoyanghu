import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({ baseURL: '/api', timeout: 30000 })

service.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('yh_token')
  if (token) cfg.headers.Authorization = 'Bearer ' + token
  return cfg
})

service.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data
      if (body.code === 401) {
        localStorage.removeItem('yh_token')
        if (location.hash.indexOf('/login') < 0) location.hash = '#/login'
        return Promise.reject(new Error(body.msg || '登录已过期'))
      }
      ElMessage.error(body.msg || '请求失败')
      return Promise.reject(new Error(body.msg || '请求失败'))
    }
    return body
  },
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('yh_token')
      if (location.hash.indexOf('/login') < 0) location.hash = '#/login'
    } else {
      ElMessage.error((err.response && err.response.data && err.response.data.msg) || err.message || '网络异常')
    }
    return Promise.reject(err)
  }
)

export default service

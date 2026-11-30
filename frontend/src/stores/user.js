import { defineStore } from 'pinia'
import { login as apiLogin, logout as apiLogout, getInfo } from '../api'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('yh_token') || '',
    user: JSON.parse(localStorage.getItem('yh_user') || 'null'),
    roles: [],
    permissions: []
  }),
  getters: {
    displayName: (s) => (s.user && (s.user.realName || s.user.nickName || s.user.username)) || '管理员',
    deptName: (s) => (s.user && (s.user.deptName || s.user.unitName)) || '琼州海峡航道养护中心'
  },
  actions: {
    async login(payload) {
      const data = await apiLogin(payload)
      this.token = data.token
      this.user = data.user
      localStorage.setItem('yh_token', data.token)
      localStorage.setItem('yh_user', JSON.stringify(data.user))
      return data
    },
    async loadInfo() {
      const data = await getInfo()
      this.user = data.user || this.user
      this.roles = data.roles || []
      this.permissions = data.permissions || []
      return data
    },
    async logout() {
      try { await apiLogout() } catch (e) { /* ignore */ }
      this.token = ''
      this.user = null
      localStorage.removeItem('yh_token')
      localStorage.removeItem('yh_user')
    }
  }
})

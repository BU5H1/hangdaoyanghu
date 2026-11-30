import request from './request'

export const login = (data) => request.post('/auth/login', data)
export const logout = () => request.post('/auth/logout')
export const getInfo = () => request.get('/auth/info')

export const crud = {
  page: (api, params) => request.get('/' + api + '/page', { params }),
  list: (api, params) => request.get('/' + api + '/list', { params }),
  detail: (api, id) => request.get('/' + api + '/' + id),
  create: (api, data) => request.post('/' + api, data),
  update: (api, data) => request.put('/' + api, data),
  remove: (api, id) => request.delete('/' + api + '/' + id),
  removeBatch: (api, ids) => request.delete('/' + api + '/batch', { data: ids })
}

export const dictApi = {
  all: () => request.get('/dict/all'),
  list: (type) => request.get('/dict/list/' + type)
}

export const statApi = {
  dashboard: () => request.get('/stat/dashboard'),
  thematic: (type) => request.get('/stat/thematic/' + type),
  plan: () => request.get('/stat/plan'),
  emergency: () => request.get('/stat/emergency')
}

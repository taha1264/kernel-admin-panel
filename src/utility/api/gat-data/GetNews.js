import api from '../../api'

const NEWS_PATH = '/News'
const ADMIN_NEWS_LIST_PATH = '/News/AdminNewsFilterList'

export const getNewsFilterPages = params => api.get(NEWS_PATH, { params })

export const getAdminNewsListRoleAdmin = (params, { signal } = {}) => api.get(ADMIN_NEWS_LIST_PATH, { params, signal })

export const getNewsWithId = id => api.get(`${NEWS_PATH}/${id}`)

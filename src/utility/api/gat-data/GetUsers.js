import api from '../../api'

const USERS_PATH = '/User/UserMannage'
const USER_DETAIL_PATH = '/User/UserDetails'

export const getUsersList = (params, { signal } = {}) => api.get(USERS_PATH, { params, signal })

export const getUserDetail = (id, { signal } = {}) => api.get(`${USER_DETAIL_PATH}/${id}`, { signal })

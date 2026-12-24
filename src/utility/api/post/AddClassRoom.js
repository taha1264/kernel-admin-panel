import api from '../../api'

export const postAddClassRoom = payload => api.post('/ClassRoom', payload)
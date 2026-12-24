import api from '../../api'

export const postAddStatus = payload => api.post('/Status', payload)
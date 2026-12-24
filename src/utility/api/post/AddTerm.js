import api from '../../api'

export const postAddTerm = payload => api.post('/Term', payload)

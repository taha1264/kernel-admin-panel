import api from '../../api'

export const postAddSessionHomeWork = payload => api.post('/Session/AddSessionHomeWork', payload)
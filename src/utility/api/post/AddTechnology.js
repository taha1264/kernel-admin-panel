import api from '../../api'

export const postAddTechnology = payload => api.post('/Technology', payload)
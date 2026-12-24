import api from '../../api'

export const putEditStatus = payload => api.put('/Status', payload)
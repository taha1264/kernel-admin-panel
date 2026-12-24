import api from '../../api'

export const putEditTerm = payload => api.put('/Term', payload)

import api from '../../api'

export const putEditUser = body => api.put('/User/UpdateUser', body)

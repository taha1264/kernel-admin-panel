import api from '../../api'

export const postAddNotification = body => api.post('/v2/notification/alert/add', body)
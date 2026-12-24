import api from '../../api'

export const patchSeeNotification = id => api.patch(`/v2/notification/alert/see/${id}`)
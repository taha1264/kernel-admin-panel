import api from '../../api'

const NOTIFICATION_PATH = '/v2/notification/alert'

export const getUnseenNotifications = ({ signal } = {}) => api.get(`${NOTIFICATION_PATH}/mineNoSeen`, { signal })

export const getMyNotifications = ({ signal } = {}) => api.get(`${NOTIFICATION_PATH}/mineAll`, { signal })
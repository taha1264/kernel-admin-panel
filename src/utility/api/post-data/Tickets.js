import api from '../../api'

export const postSendMessageSupporter = body => api.post('/ticket/message/sendSupport', body)

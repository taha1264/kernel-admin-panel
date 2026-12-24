import api from '../../api'

const mapTickets = c => ({
  id: c.id,
	userId: c.userId,
	supporterId: c.supporterId,
  title: c.problem,
	describe: c.describe,
  insetDate: c.insetDate,
  updateDate: c.updateDate,
  isDone: c.isDone
})

export const getAllTicketsAdmin = async (params) => {
  const { data } = await api.get('/ticket/AllTickets', { params })

  return (data || []).map(mapTickets)
}

export const getNotAcceptedTicketsSupporter = async (params) => {
  const { data } = await api.get('/ticket/AllTicketsNotAccepted', { params })

  return (data || []).map(mapTickets)
}

export const getMyTicketsSupporter = async (params) => {
  const { data } = await api.get('/ticket/AllTicketsMine', { params })

  return (data || []).map(mapTickets)
}

export const getTicketDetails = id => {
  const response = api.get(`/ticket/message/chatDetailUser/${id}`)
  return response
}

export const getAutoComplete = text => {
  const response = api.get(`/ticket/autoComplete/${text}`)
  return response
}
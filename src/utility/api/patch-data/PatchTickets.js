import api from "../../api";

export const patchAcceptSupporter = ticketId => api.patch(`/ticket/acceptTicket/${ticketId}`)

export const patchSeenMessage = messageId => api.patch(`/message/seen/${messageId}`)

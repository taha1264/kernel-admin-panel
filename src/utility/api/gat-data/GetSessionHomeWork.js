import api from '../../api'

const SESSION_PATH = '/Session'

export const getSessionHomeWork = (sessionId, { signal } = {}) =>
  api.get(`${SESSION_PATH}/GetSessionHomeWork`, { params: { SessionId: sessionId }, signal })

export const getSessionDetail = (sessionId, { signal } = {}) =>
  api.get(`${SESSION_PATH}/SessionDetail`, { params: { SessionId: sessionId }, signal })
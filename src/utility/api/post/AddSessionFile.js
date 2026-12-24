import api from '../../api'

export const postAddSessionFile = ({ sessionId, files }) => {
  const body = new FormData()
  body.append('SessionId', sessionId)
  Array.from(files).forEach(file => body.append('SessionFiles', file))

  return api.post('/Session/AddSessionFile', body)
}
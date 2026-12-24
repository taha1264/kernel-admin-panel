import api from '../../api'

export const deleteSessionFile = sessionFileId => api.delete('/Session/DeleteSessionFile', { data: { sessionFileId } })
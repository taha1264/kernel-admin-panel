import api from '../../api'

export const postUserAccess = ({ userId, roleId, enable }) =>
  api.post('/User/AddUserAccess', { userId, roleId, enable }, { params: { Enable: enable } })

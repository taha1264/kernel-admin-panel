import api from '../../api'

export const patchJoinGroup = id => api.patch(`/group/join/${id}`)
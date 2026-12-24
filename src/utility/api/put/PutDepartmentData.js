import api from '../../api'

export const putActiveDeActiveBuilding = body => api.put('/Building/Active', body)

export const putUpdateBuilding = body => api.put('/Building', body)

export const putUpdateDepartment = body => api.put('/Department', body)

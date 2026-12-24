import api from "../../api";

export const postCreateBuilding = body => api.post('/Building', body)

export const postCreateDepartment = body => api.post('/Department', body)
import api from '../../api'

const config = signal => ({ signal })

export const getAllGroups = ({ signal } = {}) => api.get('/group/all', config(signal))

export const getMyGroups = ({ signal } = {}) => api.get('/group/mine', config(signal))
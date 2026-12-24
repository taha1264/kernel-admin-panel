import api from '../../api'

const TECHNOLOGY_PATH = '/Technology'

export const getAdminTechnologies = ({ signal } = {}) => api.get(TECHNOLOGY_PATH, { signal })
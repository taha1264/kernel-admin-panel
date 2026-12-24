import api from '../../api'

const STATUS_PATH = '/Status'

export const getStatuses = ({ signal } = {}) => api.get(STATUS_PATH, { signal })
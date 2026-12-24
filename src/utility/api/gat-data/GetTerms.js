import api from '../../api'

const TERMS_PATH = '/Term'
const DEPARTMENTS_PATH = '/Department'

export const getTerms = ({ signal } = {}) => api.get(TERMS_PATH, { signal })

export const getDepartments = ({ signal } = {}) => api.get(DEPARTMENTS_PATH, { signal })

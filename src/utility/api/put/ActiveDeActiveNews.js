import api from '../../api'

export const putActiveAndDeActiveNews = formData => api.put('/News/ActiveDeactiveNews', formData)

import api from '../../api'

export const postAddCourseLevel = payload => api.post('/CourseLevel', payload)
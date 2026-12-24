import api from '../../api'

export const getDashboardReport = () => api.get('/Report/DashboardReport')

export const GetTechnologyUsedInCourses = () => api.get('/Report/DashboardTechnologyReport')

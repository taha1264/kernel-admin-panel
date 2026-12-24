import api from '../../api'

const COURSE_PATH = '/Course'
const COURSE_LIST_PATH = '/Course/CourseList'
const TECHNOLOGIES_PATH = '/Home/GetTechnologies'

export const getCoursesAdmin = (params, { signal } = {}) => api.get(COURSE_LIST_PATH, { params, signal })

export const getCourseDetail = (id, { signal } = {}) => api.get(`${COURSE_PATH}/${id}`, { signal })

export const getTechnologies = ({ signal } = {}) => api.get(TECHNOLOGIES_PATH, { signal })

export const getCoursesGroup = params => api.get('/CourseGroup/GetCourseGroup', { params })
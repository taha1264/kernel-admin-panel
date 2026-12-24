import api from '../../api'

const COURSE_PATH = '/Course'
const COURSE_TECHNOLOGY_PATH = '/Course/AddCourseTechnology'

export const postAddCourse = body => api.post(COURSE_PATH, body)

export const postAddCourseTechnology = ({ courseId, techId }) => api.post(COURSE_TECHNOLOGY_PATH, { courseId, techId })

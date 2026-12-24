import api from '../../api'

const COURSE_LEVEL_PATH = '/CourseLevel/GetAllCourseLevel'

export const getCourseLevels = ({ signal } = {}) => api.get(COURSE_LEVEL_PATH, { signal })
import api from '../../api'

const CREATE_COURSE_INFO_PATH = '/Course/GetCreate'

export const getCreateCourse = ({ signal } = {}) => api.get(CREATE_COURSE_INFO_PATH, { signal })

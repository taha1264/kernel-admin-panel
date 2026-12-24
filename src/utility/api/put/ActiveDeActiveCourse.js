import api from '../../api'

export const putActiveAndDeActiveCourse = ({ id, active }) => api.put('/Course/ActiveAndDeactiveCourse', { id, active })

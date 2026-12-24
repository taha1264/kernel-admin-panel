import api from '../../api'

export const putUpdateCourseStatus = ({ courseId, statusId }) => {
  const body = new FormData()
  body.append('CourseId', courseId)
  body.append('StatusId', statusId)

  return api.put('/Course/UpdateCourseStatus', body)
}

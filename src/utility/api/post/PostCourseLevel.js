import api, { assertOk } from '../../api'

export const postCourseLevel = async body => {
  const { data } = await api.post('/CourseLevel', body)

  return assertOk(data, 'افزودن سطح دوره انجام نشد')
}
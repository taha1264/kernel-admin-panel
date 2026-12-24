import api from './api'

const SOCIAL_PATH = '/CourseSocialGroup'

const mapSocial = s => ({
  id: s.id,
  courseId: s.courseId,
  name: s.groupName,
  link: s.groupLink,
  course: s.course?.title
})

const assertOk = (data, fallback) => {
  if (data && data.success === false) throw new Error(data.message || fallback)
  return data
}

export const getCourseSocials = async (courseId, { signal } = {}) => {
  const { data } = await api.get(SOCIAL_PATH, { signal })
  assertOk(data, 'دریافت گروه‌های اجتماعی انجام نشد')

  return (Array.isArray(data) ? data : []).filter(s => String(s.courseId) === String(courseId)).map(mapSocial)
}

export const addCourseSocial = async ({ courseId, name, link }) => {
  const { data } = await api.post(
    SOCIAL_PATH,
    { groupName: name, groupLink: link, courseId },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return assertOk(data, 'افزودن گروه انجام نشد')
}

export const updateCourseSocial = async ({ id, courseId, name, link }) => {
  const { data } = await api.put(
    SOCIAL_PATH,
    { id, groupName: name, groupLink: link, courseId },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return assertOk(data, 'ویرایش گروه انجام نشد')
}

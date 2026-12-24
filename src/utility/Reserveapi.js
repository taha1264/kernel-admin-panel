import api from './api'

const RESERVE_PATH = '/CourseReserve'
const ACCEPT_RESERVE_PATH = '/CourseReserve/SendReserveToCourse'

const mapReserve = r => ({
  id: r.id,
  courseId: r.courseId,
  courseGroupId: r.courseGroupId ?? r.groupId ?? null,
  studentId: r.studentId,
  student: r.studentName?.trim(),
  email: r.studentEmail,
  photo: r.studentphoto,
  accepted: r.accept
})

export const getCourseReserves = async (courseId, { signal } = {}) => {
  const { data } = await api.get(`${RESERVE_PATH}/${courseId}`, { signal })

  return (Array.isArray(data) ? data : []).map(mapReserve)
}

export const acceptReserve = async ({ courseId, courseGroupId, studentId }) => {
  const body = { courseId, studentId: Number(studentId) }
  if (courseGroupId !== undefined && courseGroupId !== null && courseGroupId !== '') {
    body.courseGroupId = String(courseGroupId)
  }

  const { data } = await api.post(ACCEPT_RESERVE_PATH, body, {
    headers: { 'Content-Type': 'application/json' }
  })

  if (data && data.success === false) throw new Error(data.message || 'تایید رزرو انجام نشد')
  return data
}

const mapGroup = g => ({
  id: g.id ?? g.groupId,
  name: g.groupName,
  capacity: g.groupCapacity
})

const toArray = data =>
  Array.isArray(data) ? data : data?.courseGroupDtos ?? data?.data ?? data?.items ?? data?.list ?? []

export const getCourseGroups = async (courseId, { teacherId, signal } = {}) => {
  if (teacherId) {
    try {
      const { data } = await api.get('/CourseGroup/GetCourseGroup', {
        params: { CourseId: courseId, TeacherId: teacherId },
        signal
      })
      const list = toArray(data)

      if (list.length) return list.map(mapGroup)
    } catch (e) {
      if (e?.code === 'ERR_CANCELED') throw e
    }
  }

  const { data } = await api.get('/CourseGroup', {
    params: { PageNumber: 1, RowsOfPage: 200, SortingCol: 'DESC', SortType: 'Expire', Query: '' },
    signal
  })

  return toArray(data)
    .filter(g => String(g.CourseId ?? g.courseId) === String(courseId))
    .map(mapGroup)
}

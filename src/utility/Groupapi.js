import api from './api'

const GROUP_PATH = '/CourseGroup'

const mapGroup = g => ({
  id: g.id ?? g.groupId,
  courseId: g.CourseId ?? g.courseId,
  name: g.groupName,
  teacher: g.teacherName || [g.teacher?.fName, g.teacher?.lName].filter(Boolean).join(' '),
  capacity: g.groupCapacity
})

const toArray = data => (Array.isArray(data) ? data : data?.courseGroupDtos ?? data?.data ?? data?.items ?? [])

const assertOk = (data, fallback) => {
  if (data && data.success === false) throw new Error(data.message || fallback)
  return data
}

const toFormData = obj => {
  const fd = new FormData()
  Object.entries(obj).forEach(([k, v]) => fd.append(k, v))
  return fd
}

export const getGroups = async (courseId, { signal } = {}) => {
  const { data } = await api.get(GROUP_PATH, {
    params: { PageNumber: 1, RowsOfPage: 200, SortingCol: 'DESC', SortType: 'Expire', Query: '' },
    signal
  })
  assertOk(data, 'دریافت گروه‌ها انجام نشد')

  return toArray(data)
    .filter(g => String(g.CourseId ?? g.courseId) === String(courseId))
    .map(mapGroup)
}

export const addGroup = async ({ courseId, name, capacity }) => {
  const { data } = await api.post(
    GROUP_PATH,
    toFormData({ GroupName: name, CourseId: courseId, GroupCapacity: capacity })
  )

  return assertOk(data, 'افزودن گروه انجام نشد')
}

export const updateGroup = async ({ id, courseId, name, capacity }) => {
  const { data } = await api.put(
    GROUP_PATH,
    toFormData({ Id: id, GroupName: name, CourseId: courseId, GroupCapacity: capacity })
  )

  return assertOk(data, 'ویرایش گروه انجام نشد')
}

export const deleteGroup = async ({ id }) => {
  const { data } = await api.delete(GROUP_PATH, { data: toFormData({ Id: id }) })

  return assertOk(data, 'حذف گروه انجام نشد')
}

import api from './api'

const ASSISTANT_PATH = '/CourseAssistance'

const assertOk = (data, fallback) => {
  if (data && data.success === false) throw new Error(data.message || fallback)
  return data
}

const mapAssistant = a => ({
  id: a.id,
  courseId: a.courseId,
  userId: a.userId,
  name: a.assistanceName,
  course: a.courseName,
  registeredAt: a.inserDate
})

export const getAssistants = async (courseId, { signal } = {}) => {
  const { data } = await api.get(ASSISTANT_PATH, { signal })
  assertOk(data, 'دریافت دستیاران انجام نشد')

  return (Array.isArray(data) ? data : []).filter(a => String(a.courseId) === String(courseId)).map(mapAssistant)
}

export const addAssistant = async ({ courseId, userId }) => {
  const { data } = await api.post(
    ASSISTANT_PATH,
    { courseId, userId: Number(userId) },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return assertOk(data, 'افزودن دستیار انجام نشد')
}

export const updateAssistant = async ({ id, courseId, userId }) => {
  const { data } = await api.put(
    ASSISTANT_PATH,
    { id, courseId, userId: Number(userId) },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return assertOk(data, 'ویرایش دستیار انجام نشد')
}

const toUserArray = data => {
  if (Array.isArray(data)) return data

  const found = ['listUser', 'users', 'userList', 'data', 'items', 'list', 'result'].find(k => Array.isArray(data?.[k]))
  return found ? data[found] : []
}

const mapUser = u => {
  const label = (u.fullName || `${u.fName ?? ''} ${u.lName ?? ''}`).trim() || u.userName || u.gmail || `کاربر ${u.id}`

  return { value: u.id ?? u.userId, label }
}

export const getUserOptions = async ({ signal } = {}) => {
  const { data } = await api.get('/User/UserMannage', {
    params: {
      PageNumber: 1,
      RowsOfPage: 200,
      SortingCol: 'DESC',
      SortType: 'InsertDate',
      Query: '',
      IsActiveUser: true,
      IsDeletedUser: false
    },
    signal
  })
  assertOk(data, 'دریافت کاربران انجام نشد')

  return toUserArray(data)
    .map(mapUser)
    .filter(o => o.value !== undefined && o.value !== null)
}

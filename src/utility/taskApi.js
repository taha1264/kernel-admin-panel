import api from './api'

const TASK_PATH = '/AssistanceWork'

const assertOk = (data, fallback) => {
  if (data && data.success === false) throw new Error(data.message || fallback)
  return data
}

const mapTask = t => ({
  id: t.id,
  assistanceId: t.assistanceId,
  title: t.worktitle,
  description: t.workDescribe,
  assistant: [t.assistance?.user?.fName, t.assistance?.user?.lName].filter(Boolean).join(' '),
  date: t.workDate
})

export const getTasks = async ({ signal } = {}) => {
  const { data } = await api.get(TASK_PATH, { signal })
  assertOk(data, 'دریافت وظایف انجام نشد')

  return (Array.isArray(data) ? data : []).map(mapTask)
}

const toBody = ({ assistanceId, title, description, date }) => ({
  worktitle: title,
  workDescribe: description,
  assistanceId,
  workDate: date
})

export const addTask = async task => {
  const { data } = await api.post(TASK_PATH, toBody(task), { headers: { 'Content-Type': 'application/json' } })

  return assertOk(data, 'افزودن وظیفه انجام نشد')
}

export const updateTask = async ({ id, ...task }) => {
  const { data } = await api.put(
    TASK_PATH,
    { id, ...toBody(task) },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return assertOk(data, 'ویرایش وظیفه انجام نشد')
}

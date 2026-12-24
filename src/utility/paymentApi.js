import api from './api'

const mapPayment = (p, index) => {
  const amount = Number(p.Paid ?? p.paid ?? 0) || null
  const paid = p.peymentDone ?? Boolean(amount && p.accept !== false)

  return {
    id: p.id ?? `${p.studentId}-${index}`,
    studentId: p.studentId,
    student: (p.studentName || `${p.student?.fName ?? ''} ${p.student?.lName ?? ''}`).trim() || '-',
    photo: p.student?.currentPictureAddress,
    group: p.groupName || '-',
    amount,
    paid,
    paidAt: p.PeymentDate ?? p.instertDate ?? null
  }
}

export const getCoursePayments = async (courseId, { signal } = {}) => {
  const { data } = await api.get('/CoursePayment/ListOfWhoIsPay', { params: { CourseId: courseId }, signal })

  if (data && data.success === false) throw new Error(data.message || 'دریافت پرداخت‌ها انجام نشد')

  return (Array.isArray(data) ? data : []).map(mapPayment)
}

export const mapComments = (response, teachersByCourse = {}) =>
  (response?.data?.comments ?? []).map(comment => ({
    id: comment.id,
    courseId: comment.courseId,
    author: comment.userFullName || comment.author || 'کاربر ناشناس',
    title: comment.title,
    text: comment.describe,
    accepted: !!comment.accept,
    teacher: teachersByCourse[comment.courseId] || ''
  }))

export const mapTeachersByCourse = response =>
  Object.fromEntries((response?.data?.courseDtos ?? []).map(course => [course.courseId, course.fullName]))

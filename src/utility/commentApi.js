import api, { assertOk } from './api'

const COMMENTS_PATH = '/Course/CommentManagment'
const ACCEPT_COMMENT_PATH = '/Course/AcceptCourseComment'
const REPLY_COMMENT_PATH = '/Course/AddReplyCourseComment'

const MAX_ROWS = 1000

const mapComment = c => ({
  id: c.id,
  courseId: c.courseId,
  author: c.userFullName || c.author,
  title: c.title,
  text: c.describe,
  accepted: c.accept
})

const fetchComments = async ({ query, signal }) => {
  const { data } = await api.get(COMMENTS_PATH, {
    params: {
      PageNumber: 1,
      RowsOfPage: MAX_ROWS,
      SortingCol: 'DESC',
      SortType: 'InsertDate',
      Query: query
    },
    signal
  })

  return data?.comments || []
}

export const getCourseComments = async (courseId, { query = '', signal } = {}) => {
  const comments = await fetchComments({ query, signal })

  return comments.filter(c => String(c.courseId) === String(courseId)).map(mapComment)
}

export const acceptComment = async commentId => {
  const { data } = await api.post(ACCEPT_COMMENT_PATH, null, { params: { CommentCourseId: commentId } })

  return assertOk(data, 'تایید دیدگاه انجام نشد')
}

export const replyToComment = async ({ commentId, courseId, title, describe }) => {
  const body = new FormData()
  body.append('CommentId', commentId)
  body.append('CourseId', courseId)
  body.append('Title', title)
  body.append('Describe', describe)

  const { data } = await api.post(REPLY_COMMENT_PATH, body)

  return assertOk(data, 'ارسال پاسخ انجام نشد')
}

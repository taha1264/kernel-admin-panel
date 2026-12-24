import api from '../../api'

const REPLY_COMMENT_PATH = '/Course/AddReplyCourseComment'

export const postReplyComment = ({ commentId, courseId, title, describe }) => {
  const body = new FormData()
  body.append('CommentId', commentId)
  body.append('CourseId', courseId)
  body.append('Title', title)
  body.append('Describe', describe)

  return api.post(REPLY_COMMENT_PATH, body)
}

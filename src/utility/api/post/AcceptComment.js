import api from '../../api'

const ACCEPT_COMMENT_PATH = '/Course/AcceptCourseComment'

export const postAcceptComment = commentId =>
  api.post(ACCEPT_COMMENT_PATH, null, { params: { CommentCourseId: commentId } })

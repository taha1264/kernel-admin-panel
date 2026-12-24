import api from './api'

const COMMENTS_PATH = '/News/GetAdminNewsComments'
const REPLY_COMMENT_PATH = '/News/CreateNewsReplyComment'

const mapComment = c => ({
  id: c.id,
  author: c.userFullName || c.author || 'کاربر ناشناس',
  title: c.title,
  text: c.describe,
  insertDate: c.inserDate
})

export const getNewsComments = async (newsId, { signal } = {}) => {
  const { data } = await api.get(COMMENTS_PATH, {
    params: {
      NewsId: newsId
    },
    signal
  })

  return (data || []).filter(c => String(c.newsId) === String(newsId)).map(mapComment)
}

export const replyToComment = async ({ commentId, newsId, title, describe, userIpAddress, userId }) => {
  const body = {
    newsId: newsId,
    title: title,
    describe: describe,
    userIpAddress: userIpAddress,
    userId: userId,
    parentId: commentId
  }

  const { data } = await api.post(REPLY_COMMENT_PATH, body)

  if (data && data.success === false) throw new Error(data.message || 'ارسال پاسخ انجام نشد')
  return data
}

export const addCommentLikeNews = (like, CommentId) => {
  return api.post(`/News/CommentLike/${CommentId}`, null, { params: { LikeType: like } })
}

export const deleteCommentLikeNews = likeId => {
  return api.delete('/News/DeleteCommentLikeNews', { data: { deleteEntityId: likeId } })
}

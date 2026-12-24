import api from '../../api'

const COMMENTS_PATH = '/Course/CommentManagment'

export const getCommentsAdmin = (params, { signal } = {}) => api.get(COMMENTS_PATH, { params, signal })

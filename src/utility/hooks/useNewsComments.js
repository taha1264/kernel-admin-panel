import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { getNewsComments, replyToComment } from '../newsCommentApi'

const commentsKey = newsId => ['newsComments', newsId]

export const useNewsComments = newsId =>
  useQuery({
    queryKey: [...commentsKey(newsId)],
    queryFn: ({ signal }) => getNewsComments(newsId, { signal }),
    placeholderData: keepPreviousData,
    retry: false
  })

const useCommentMutation = (newsId, mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(successMessage)
      queryClient.invalidateQueries({ queryKey: commentsKey(newsId) })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useReplyToComment = newsId => useCommentMutation(newsId, replyToComment, 'پاسخ شما ثبت شد')

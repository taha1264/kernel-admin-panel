import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { acceptComment, getCourseComments, replyToComment } from '../commentApi'

const commentsKey = courseId => ['courseComments', courseId]

export const useCourseComments = (courseId, query) =>
  useQuery({
    queryKey: [...commentsKey(courseId), query],
    queryFn: ({ signal }) => getCourseComments(courseId, { query, signal }),
    placeholderData: keepPreviousData
  })

const useCommentMutation = (courseId, mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(successMessage)
      queryClient.invalidateQueries({ queryKey: commentsKey(courseId) })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useAcceptComment = courseId => useCommentMutation(courseId, acceptComment, 'دیدگاه تایید شد')

export const useReplyToComment = courseId => useCommentMutation(courseId, replyToComment, 'پاسخ شما ثبت شد')

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { addAssistant, getAssistants, getUserOptions, updateAssistant } from '../assistantApi'

const assistantsKey = courseId => ['courseAssistants', courseId]

export const useAssistants = courseId =>
  useQuery({
    queryKey: assistantsKey(courseId),
    queryFn: ({ signal }) => getAssistants(courseId, { signal })
  })

export const useUserOptions = enabled =>
  useQuery({
    queryKey: ['userOptions'],
    queryFn: ({ signal }) => getUserOptions({ signal }),
    enabled,
    staleTime: 5 * 60 * 1000
  })

const useAssistantMutation = (courseId, mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: data => {
      toast.success(data?.message || successMessage)
      queryClient.invalidateQueries({ queryKey: assistantsKey(courseId) })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useAddAssistant = courseId => useAssistantMutation(courseId, addAssistant, 'دستیار اضافه شد')
export const useUpdateAssistant = courseId => useAssistantMutation(courseId, updateAssistant, 'دستیار ویرایش شد')

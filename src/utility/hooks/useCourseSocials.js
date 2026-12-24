import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { addCourseSocial, getCourseSocials, updateCourseSocial } from '../socialApi'

const socialsKey = courseId => ['courseSocials', courseId]

export const useCourseSocials = courseId =>
  useQuery({
    queryKey: socialsKey(courseId),
    queryFn: ({ signal }) => getCourseSocials(courseId, { signal })
  })

const useSocialMutation = (courseId, mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: data => {
      toast.success(data?.message || successMessage)
      queryClient.invalidateQueries({ queryKey: socialsKey(courseId) })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useAddSocial = courseId => useSocialMutation(courseId, addCourseSocial, 'گروه اجتماعی اضافه شد')

export const useUpdateSocial = courseId => useSocialMutation(courseId, updateCourseSocial, 'گروه اجتماعی ویرایش شد')

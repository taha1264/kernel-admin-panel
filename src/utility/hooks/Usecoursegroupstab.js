import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { addGroup, deleteGroup, getGroups, updateGroup } from '../groupApi'

const groupsKey = courseId => ['courseGroupsTab', courseId]

export const useGroups = courseId =>
  useQuery({
    queryKey: groupsKey(courseId),
    queryFn: ({ signal }) => getGroups(courseId, { signal })
  })

const useGroupMutation = (courseId, mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: data => {
      toast.success(data?.message || successMessage)
      queryClient.invalidateQueries({ queryKey: groupsKey(courseId) })
      queryClient.invalidateQueries({ queryKey: ['courseGroups', courseId] })
      queryClient.invalidateQueries({ queryKey: ['courseDetail', courseId] })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useAddGroup = courseId => useGroupMutation(courseId, addGroup, 'گروه اضافه شد')
export const useUpdateGroup = courseId => useGroupMutation(courseId, updateGroup, 'گروه ویرایش شد')
export const useDeleteGroup = courseId => useGroupMutation(courseId, deleteGroup, 'گروه حذف شد')

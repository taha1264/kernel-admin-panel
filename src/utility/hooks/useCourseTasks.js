import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { addTask, getTasks, updateTask } from '../taskApi'

const TASKS_KEY = ['courseTasks']

export const useTasks = () =>
  useQuery({
    queryKey: TASKS_KEY,
    queryFn: ({ signal }) => getTasks({ signal })
  })

const useTaskMutation = (mutationFn, successMessage) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: data => {
      toast.success(data?.message || successMessage)
      queryClient.invalidateQueries({ queryKey: TASKS_KEY })
    },
    onError: error => toast.error(getErrorMessage(error))
  })
}

export const useAddTask = () => useTaskMutation(addTask, 'وظیفه اضافه شد')
export const useUpdateTask = () => useTaskMutation(updateTask, 'وظیفه ویرایش شد')

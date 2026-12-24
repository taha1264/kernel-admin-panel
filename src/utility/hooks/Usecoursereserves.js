import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { acceptReserve, getCourseGroups, getCourseReserves } from '../reserveApi'

const reservesKey = courseId => ['courseReserves', courseId]

export const useCourseReserves = courseId =>
  useQuery({
    queryKey: reservesKey(courseId),
    queryFn: ({ signal }) => getCourseReserves(courseId, { signal })
  })

export const useAcceptReserve = courseId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ courseId: cid, studentId, courseGroupId, teacherId }) => {
      let groupId = courseGroupId

      if (!groupId) {
        const groups = await queryClient.fetchQuery({
          queryKey: ['courseGroups', cid, teacherId ?? null],
          queryFn: () => getCourseGroups(cid, { teacherId }),
          staleTime: 0
        })

        if (!groups.length) throw new Error('برای این دوره گروهی پیدا نشد')
        groupId = groups[0].id
      }

      return acceptReserve({ courseId: cid, courseGroupId: groupId, studentId })
    },
    onSuccess: () => {
      toast.success('رزرو تایید شد')
      queryClient.invalidateQueries({ queryKey: reservesKey(courseId) })
    },
    onError: async (error, variables) => {
      try {
        const list = await queryClient.fetchQuery({
          queryKey: reservesKey(courseId),
          queryFn: () => getCourseReserves(courseId),
          staleTime: 0
        })
        const done = list.find(r => String(r.studentId) === String(variables.studentId))?.accepted

        if (done) return toast.success('رزرو تایید شد')
      } catch {
        // If this check fails again, the same original error will be displayed below.
      }
      toast.error(getErrorMessage(error))
    }
  })
}

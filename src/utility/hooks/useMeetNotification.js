import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api'
import { getCoursePayments } from '../paymentApi'
import { getCourseReserves } from '../reserveApi'
import { postAddNotification } from '../api/post/AddNotification'
import { getMeetLink } from '../meetLink'

export const useSendMeetNotification = courseId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ group }) => {
      const [reserves, payments] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: ['courseReserves', courseId],
          queryFn: () => getCourseReserves(courseId),
          staleTime: 0
        }),
        queryClient.fetchQuery({
          queryKey: ['coursePayments', courseId],
          queryFn: () => getCoursePayments(courseId),
          staleTime: 0
        })
      ])

      const fromReserves = reserves.filter(r => r.accepted && String(r.courseGroupId) === String(group.id))
      const fromPayments = payments.filter(p => p.paid && p.group === group.name)
      const userIds = [...new Set([...fromReserves, ...fromPayments].map(item => Number(item.studentId)))]

      if (!userIds.length) throw new Error('دانشجویی برای این گروه پیدا نشد')

      const message = `کلاس ${group.name} شروع شد: ${getMeetLink(courseId, group.id)}`
      await Promise.all(userIds.map(userId => postAddNotification({ message, userId })))

      return userIds.length
    },
    onSuccess: count => toast.success(`نوتیفیکیشن برای ${count} نفر ارسال شد`),
    onError: error => toast.error(getErrorMessage(error))
  })
}
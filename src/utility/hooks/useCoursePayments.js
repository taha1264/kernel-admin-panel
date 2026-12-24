import { useQuery } from '@tanstack/react-query'
import { getCoursePayments } from '../paymentApi'

export const useCoursePayments = courseId =>
  useQuery({
    queryKey: ['coursePayments', courseId],
    queryFn: ({ signal }) => getCoursePayments(courseId, { signal })
  })

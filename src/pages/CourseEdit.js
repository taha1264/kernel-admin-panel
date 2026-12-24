import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Card, CardBody, CardHeader, CardTitle, Spinner } from 'reactstrap'

import CourseEditForm from '../@core/components/courses/CourseEditForm'
import { assertOk, getErrorMessage } from '../utility/api'
import { getCourseDetail } from '../utility/api/gat-data/GetCourses'
import { getCreateCourse } from '../utility/api/gat-data/GetCreateCourse'
import { putEditCourse } from '../utility/api/put/EditCourse'
import { mapCourseDetail, mapCreateCourseOptions, emptyCourseOptions } from '../utility/mapCourse'
import { shouldRetry } from '../utility/hooks/shouldRetry'

const toISO = date => (date ? new Date(date).toISOString() : '')

const buildEditFormData = (id, values, course) => {
  const body = new FormData()

  body.append('Id', id)
  body.append('Title', values.title)
  body.append('Describe', JSON.stringify(values.description))
  body.append('MiniDescribe', values.shortDescription)
  body.append('Cost', values.price)
  body.append('Capacity', values.capacity)
  body.append('TeacherId', values.teacherId)
  body.append('CourseLvlId', values.courseLevel)
  body.append('StartTime', toISO(values.startDate))
  body.append('EndTime', toISO(values.endDate))
  body.append('GoogleTitle', values.googleTitle)
  body.append('ImageAddress', course.imageAddress || '')
  body.append('TumbImageAddress', course.tumbImageAddress || '')
  if (values.image) body.append('Image', values.image)

  return body
}

const CourseEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const goToDetail = () => navigate(`/courses/Detail/${id}`)

  const courseDetail = useQuery({
    queryKey: ['courseDetail', id],
    queryFn: ({ signal }) => getCourseDetail(id, { signal }),
    select: mapCourseDetail,
    retry: shouldRetry
  })

  const createInfo = useQuery({
    queryKey: ['courseCreateInfo'],
    queryFn: ({ signal }) => getCreateCourse({ signal }),
    select: mapCreateCourseOptions,
    staleTime: 5 * 60 * 1000
  })

  const saveCourse = useMutation({
    mutationFn: async body => {
      const { data } = await putEditCourse(body)
      return assertOk(data, 'ویرایش دوره انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'دوره با موفقیت ویرایش شد')
      queryClient.invalidateQueries({ queryKey: ['courseDetail', id] })
      queryClient.invalidateQueries({ queryKey: ['coursesAdmin'] })
      goToDetail()
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  if (courseDetail.isLoading) {
    return (
      <div className='text-center py-5'>
        <Spinner color='primary' />
      </div>
    )
  }

  if (courseDetail.isError) {
    return (
      <Alert color='danger'>
        <div className='alert-body d-flex align-items-center justify-content-between'>
          <span>{getErrorMessage(courseDetail.error)}</span>
          <Button color='danger' size='sm' outline onClick={() => courseDetail.refetch()}>
            تلاش مجدد
          </Button>
        </div>
      </Alert>
    )
  }

  const course = courseDetail.data

  return (
    <Card>
      <CardHeader>
        <CardTitle tag='h4'>ویرایش دوره: {course.title}</CardTitle>
      </CardHeader>
      <CardBody>
        <CourseEditForm
          course={course}
          options={createInfo.data ?? emptyCourseOptions}
          loading={createInfo.isFetching}
          submitting={saveCourse.isPending}
          onSubmit={values => saveCourse.mutate(buildEditFormData(id, values, course))}
          onCancel={goToDetail}
        />
      </CardBody>
    </Card>
  )
}

export default CourseEdit

// ** React Imports
import { useNavigate } from 'react-router-dom'

// ** Third Party
import { Eye } from 'react-feather'
import { Card, Table, Badge, Spinner, UncontrolledTooltip } from 'reactstrap'

// ** Utils
import { useQueries } from '@tanstack/react-query'
import { getCourseDetail } from '../../../utility/api/gat-data/GetCourses'
import { mapCourseDetail } from '../../../utility/mapCourse'
import { shouldRetry } from '../../../utility/hooks/shouldRetry'

const fa = n => Number(n).toLocaleString('fa-IR')

const courseStatusColors = {
  'درحال برگذاری': 'light-success',
  'پیش فروش': 'light-warning',
  'تمام شده': 'light-secondary'
}

const reserveStatusColors = {
  'تایید شده': 'light-success',
  'در انتظار تایید': 'light-secondary'
}

const UserCoursesTab = ({ variant, items }) => {
  const navigate = useNavigate()
  const isReserved = variant === 'reserved'
  const colSpan = isReserved ? 7 : 6

  const queries = useQueries({
    queries: items.map(item => ({
      queryKey: ['courseDetail', item.courseId],
      queryFn: ({ signal }) => getCourseDetail(item.courseId, { signal }),
      staleTime: 5 * 60 * 1000,
      retry: shouldRetry
    }))
  })
  const isLoading = queries.some(query => query.isLoading)

  const rows = items.map((item, index) => {
    const course = queries[index].data
    return {
      courseId: item.courseId,
      title: course?.title || item.courseName || '—',
      teacher: course?.teacher || '—',
      price: course?.price,
      capacity: course?.capacity,
      status: course?.status,
      reserveStatus: item.accept ? 'تایید شده' : 'در انتظار تایید'
    }
  })

  const renderBody = () => {
    if (isLoading) {
      return (
        <tr>
          <td colSpan={colSpan} className='text-center py-4'>
            <Spinner size='sm' color='primary' />
          </td>
        </tr>
      )
    }

    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={colSpan} className='text-center text-muted py-4'>
            {isReserved ? 'دوره رزرو شده ای وجود ندارد' : 'دوره ثبت نام شده ای وجود ندارد'}
          </td>
        </tr>
      )
    }

    return rows.map((row, index) => (
      <tr key={`${row.courseId}-${index}`}>
        <td className='fw-bold'>{row.title}</td>
        <td>{row.teacher}</td>
        <td>{row.price != null ? `${fa(row.price)} تومان` : '—'}</td>
        <td>{row.capacity != null ? fa(row.capacity) : '—'}</td>
        <td>
          {row.status ? (
            <Badge pill color={courseStatusColors[row.status] || 'light-secondary'}>
              {row.status}
            </Badge>
          ) : (
            '—'
          )}
        </td>
        {isReserved && (
          <td>
            <Badge pill color={reserveStatusColors[row.reserveStatus]}>
              {row.reserveStatus}
            </Badge>
          </td>
        )}
        <td className='text-end'>
          <button
            type='button'
            id={`user-course-${variant}-${index}`}
            aria-label='مشاهده دوره'
            className='user-detail__action'
            onClick={() => navigate(`/courses/Detail/${row.courseId}`)}
          >
            <Eye size={16} />
          </button>
          <UncontrolledTooltip target={`user-course-${variant}-${index}`}>مشاهده دوره</UncontrolledTooltip>
        </td>
      </tr>
    ))
  }

  return (
    <Card className='overflow-hidden'>
      <div className='user-detail__table-wrap'>
        <Table hover responsive={false} className='user-detail__table mb-0'>
          <thead>
            <tr>
              <th>عنوان دوره</th>
              <th>استاد</th>
              <th>هزینه دوره</th>
              <th>ظرفیت دوره</th>
              <th>وضعیت دوره</th>
              {isReserved && <th>وضعیت رزرو</th>}
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>
    </Card>
  )
}

export default UserCoursesTab

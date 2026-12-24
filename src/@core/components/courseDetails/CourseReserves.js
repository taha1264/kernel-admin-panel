// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import { Check, Search } from 'react-feather'
import {
  Card,
  Input,
  Label,
  Table,
  Badge,
  Alert,
  Spinner,
  Button,
  Pagination,
  PaginationItem,
  PaginationLink,
  UncontrolledTooltip
} from 'reactstrap'

import { useQuery } from '@tanstack/react-query'
import { getCourseDetail } from '../../../utility/api/gat-data/GetCourses'
import { mapCourseDetail } from '../../../utility/mapCourse'

// ** Components & Hooks
import Avatar from '@components/avatar'
import { getErrorMessage } from '../../../utility/api'

// ** Styles
import './course-reserves.scss'
import { useAcceptReserve, useCourseReserves } from '../../../utility/hooks/Usecoursereserves'

const AVATAR_COLORS = [
  'light-primary',
  'light-success',
  'light-info',
  'light-warning',
  'light-danger',
  'light-secondary'
]
const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const isValidPhoto = url => typeof url === 'string' && /^https?:\/\//.test(url)

const StudentAvatar = ({ reserve }) =>
  isValidPhoto(reserve.photo) ? (
    <Avatar img={reserve.photo} imgHeight='32' imgWidth='32' />
  ) : (
    <Avatar initials content={reserve.student || '-'} color={AVATAR_COLORS[reserve.studentId % AVATAR_COLORS.length]} />
  )

const CourseReserves = () => {
  const { id: courseId } = useParams()

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const { data: reserves = [], isPending, isError, error, isFetching, refetch } = useCourseReserves(courseId)
  const { data: course } = useQuery({
    queryKey: ['courseDetail', courseId],
    queryFn: ({ signal }) => getCourseDetail(courseId, { signal }),
    select: mapCourseDetail
  })
  const { mutate: accept, isPending: isAccepting, variables } = useAcceptReserve(courseId)

  const startAccept = r =>
    accept({
      courseId: r.courseId || courseId,
      courseGroupId: r.courseGroupId,
      studentId: r.studentId,
      teacherId: course?.teacherId
    })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = q
      ? reserves.filter(r => [r.student, r.email].some(v => (v || '').toLowerCase().includes(q)))
      : reserves

    return [...list].sort(
      (a, b) => (a.student || '').localeCompare(b.student || '', 'fa') || String(a.id).localeCompare(String(b.id))
    )
  }, [reserves, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  const renderBody = () => {
    if (isPending) {
      return (
        <tr>
          <td colSpan={4} className='text-center py-4'>
            <Spinner color='primary' />
          </td>
        </tr>
      )
    }

    if (isError) {
      return (
        <tr>
          <td colSpan={4} className='py-2'>
            <Alert color='danger' className='mb-0'>
              <div className='alert-body d-flex justify-content-between align-items-center'>
                <span>{getErrorMessage(error)}</span>
                <Button size='sm' color='danger' outline disabled={isFetching} onClick={refetch}>
                  تلاش مجدد
                </Button>
              </div>
            </Alert>
          </td>
        </tr>
      )
    }

    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={4} className='text-center text-muted py-4'>
            رزروی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(r => (
      <tr key={r.id}>
        <td>
          <div className='d-flex align-items-center gap-1'>
            <StudentAvatar reserve={r} />
            <span className='fw-bold'>{r.student}</span>
          </div>
        </td>
        <td className='fw-bold'>{r.email}</td>
        <td>
          <Badge pill color={r.accepted ? 'light-success' : 'light-secondary'}>
            {r.accepted ? 'تایید شده' : 'در انتظار تایید'}
          </Badge>
        </td>
        <td>
          <div className='course-reserves__actions'>
            {!r.accepted && (
              <>
                <button
                  type='button'
                  id={`accept-reserve-${r.id}`}
                  aria-label='تایید رزرو'
                  disabled={isAccepting}
                  onClick={() => startAccept(r)}
                >
                  {isAccepting && variables?.studentId === r.studentId ? <Spinner size='sm' /> : <Check size={16} />}
                </button>
                <UncontrolledTooltip target={`accept-reserve-${r.id}`}>تایید رزرو</UncontrolledTooltip>
              </>
            )}
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <Card className='course-reserves'>
      <div className='course-reserves__toolbar'>
        <div className='course-reserves__search'>
          <Label for='reserves-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='reserves-search'
              value={search}
              placeholder='جستجوی رزروها...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-reserves__search-icon' />
          </div>
        </div>

        <div className='course-reserves__size'>
          <Label for='reserves-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='reserves-size'
            type='select'
            value={pageSize}
            onChange={e => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            {PAGE_SIZES.map(s => (
              <option key={s} value={s}>
                {fa(s)}
              </option>
            ))}
          </Input>
        </div>
      </div>

      <div className='course-reserves__table-wrap'>
        <Table hover responsive={false} className='course-reserves__table mb-0'>
          <thead>
            <tr>
              <th>دانشجو</th>
              <th>ایمیل دانشجو</th>
              <th>وضعیت رزرو</th>
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-reserves__footer'>
        <small className='text-muted'>{fa(filtered.length)} رزرو</small>
        <Pagination className='mb-0'>
          <PaginationItem disabled={current === 1}>
            <PaginationLink
              previous
              href='#'
              onClick={e => {
                e.preventDefault()
                setPage(current - 1)
              }}
            />
          </PaginationItem>
          {Array.from({ length: pageCount }, (_, i) => i + 1).map(n => (
            <PaginationItem key={n} active={n === current}>
              <PaginationLink
                href='#'
                onClick={e => {
                  e.preventDefault()
                  setPage(n)
                }}
              >
                {fa(n)}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem disabled={current === pageCount}>
            <PaginationLink
              next
              href='#'
              onClick={e => {
                e.preventDefault()
                setPage(current + 1)
              }}
            />
          </PaginationItem>
        </Pagination>
      </div>
    </Card>
  )
}

export default CourseReserves

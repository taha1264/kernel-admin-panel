// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import { Search } from 'react-feather'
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
  PaginationLink
} from 'reactstrap'

// ** Components
import Avatar from '@components/avatar'
import { getErrorMessage } from '../../../utility/api'
import { useCoursePayments } from '../../../utility/hooks/useCoursePayments'

// ** Styles
import './course-payments.scss'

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
const formatDate = d => new Date(d).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })

const CoursePayments = () => {
  const { id: courseId } = useParams()
  const { data: payments = [], isPending, isError, error, isFetching, refetch } = useCoursePayments(courseId)

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return payments
    return payments.filter(p => [p.student, p.group].some(v => (v || '').toLowerCase().includes(q)))
  }, [payments, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  return (
    <Card className='course-payments'>
      <div className='course-payments__toolbar'>
        <div className='course-payments__search'>
          <Label for='payments-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='payments-search'
              value={search}
              placeholder='جستجوی پرداخت‌ها...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-payments__search-icon' />
          </div>
        </div>

        <div className='course-payments__size'>
          <Label for='payments-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='payments-size'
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

      <div className='course-payments__table-wrap'>
        <Table hover responsive={false} className='course-payments__table mb-0'>
          <thead>
            <tr>
              <th>نام دانشجو</th>
              <th>نام گروه</th>
              <th>مبلغ پرداختی</th>
              <th>وضعیت پرداخت</th>
              <th>تاریخ پرداخت</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr>
                <td colSpan={5} className='text-center py-4'>
                  <Spinner color='primary' />
                </td>
              </tr>
            )}
            {!isPending && isError && (
              <tr>
                <td colSpan={5} className='py-2'>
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
            )}
            {!isPending && !isError && rows.length === 0 && (
              <tr>
                <td colSpan={5} className='text-center text-muted py-4'>
                  پرداختی پیدا نشد
                </td>
              </tr>
            )}
            {!isPending &&
              !isError &&
              rows.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <div className='d-flex align-items-center gap-1'>
                      {isValidPhoto(p.photo) ? (
                        <Avatar img={p.photo} imgHeight='32' imgWidth='32' />
                      ) : (
                        <Avatar initials content={p.student} color={AVATAR_COLORS[i % AVATAR_COLORS.length]} />
                      )}
                      <span className='fw-bold'>{p.student}</span>
                    </div>
                  </td>
                  <td className='fw-bold'>{p.group}</td>
                  <td className='fw-bold'>{p.amount ? `${fa(p.amount)} تومان` : '-'}</td>
                  <td>
                    <Badge pill color={p.paid ? 'light-success' : 'light-warning'}>
                      {p.paid ? 'پرداخت شده' : 'پرداختی ندارد'}
                    </Badge>
                  </td>
                  <td className='fw-bold'>{p.paid && p.paidAt ? formatDate(p.paidAt) : '-'}</td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      <div className='course-payments__footer'>
        <small className='text-muted'>{fa(filtered.length)} پرداخت</small>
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

export default CoursePayments

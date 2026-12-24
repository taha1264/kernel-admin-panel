import { Fragment, useState } from 'react'
import { getErrorMessage } from '../utility/api'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardTitle,
  Col,
  Input,
  Label,
  Pagination,
  PaginationItem,
  PaginationLink,
  Spinner,
  Table,
  UncontrolledTooltip
} from 'reactstrap'
import { CheckSquare, Edit, Eye, MessageCircle, Send } from 'react-feather'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
// import ticketModal from '../@core/components/Department/ticketModal'
import {
  getAllTicketsAdmin,
  getMyTicketsSupporter,
  getNotAcceptedTicketsSupporter
} from '../utility/api/gat-data/GetTicket'
import { useNavigate, useParams } from 'react-router-dom'
import { patchAcceptSupporter } from '../utility/api/patch-data/PatchTickets'
import toast from 'react-hot-toast'

const PAGE_SIZES = [10, 20, 50]

const Tickets = () => {
  const pageParams = useParams()
  const pageType = pageParams.pageType

  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [value, setValue] = useState('')

  const navigate = useNavigate()

  const params = {
    perPage: pageSize
  }

  const {
    data: tickets = [],
    isPending,
    isError,
    error,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['tickets',params,pageType],
    queryFn: () =>
      pageType == 'all'
        ? getAllTicketsAdmin(params)
        : pageType == 'notAccepted'
        ? getNotAcceptedTicketsSupporter(params)
        : pageType == 'mine' && getMyTicketsSupporter(params),
    retry: false
  })

  const pageCount = Math.max(1, Math.ceil(tickets.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = tickets
    .slice((current - 1) * pageSize, current * pageSize)
    .filter(item => item.title.toLowerCase().includes(value.toLowerCase()))

  const handleFilter = val => {
    setValue(val)
  }

  const queryClient = useQueryClient()

  const acceptTicket = useMutation({
    mutationFn: patchAcceptSupporter,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['tickets']
      }),
        toast.success('تیکت مورد نظر پذیرفته شد')
    },
    onError: error => {
      toast.error(error.message)
    }
  })

  const ActiveDeActiveTickets = row => {
    return row?.isDone ? (
      <Badge color={pageType == 'notAccepted' ? 'light-danger' : 'light-success'} pill>
        بسته شده
      </Badge>
    ) : (
      <Badge color={pageType == 'notAccepted' ? 'light-warning' : 'light-primary'} pill>
        {pageType == 'notAccepted' ? 'درانتظار تایید' : 'درحال بررسی'}
      </Badge>
    )
  }

  const renderBody = () => {
    if (isPending) {
      return (
        <tr>
          <td colSpan={5} className='text-center py-4'>
            <Spinner color='primary' />
          </td>
        </tr>
      )
    }

    if (isError) {
      return (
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
      )
    }

    if (tickets?.length === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            تیکتی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <Fragment key={c.id}>
        <tr>
          <td className='fw-bold'>{c.title}</td>
          <td className='fw-bold'>{c.userId}</td>
          <td className='text-muted'>{ActiveDeActiveTickets(c)}</td>
          <td className='fw-bold'>
            {new Date(c.updateDate).toLocaleDateString('fa-IR-u-nu-latn', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </td>
          <td>
            <div className='course-comments__actions'>
              <>
                <button
                  type='button'
                  id={`detail-${c.id}`}
                  aria-label='جزییات'
                  onClick={() => {
                    navigate(`/tickets/details/${c.id}`)
                  }}
                >
                  <Eye size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`detail-${c.id}`}>مشاهده جزئیات</UncontrolledTooltip>

              {pageType == 'notAccepted' && !c.isDone && (
                <Fragment>
                  <>
                    <button
                      disabled={acceptTicket.isPending}
                      type='button'
                      id={`accept-${c.id}`}
                      aria-label='پذیرفتن'
                      onClick={() => {
                        acceptTicket.mutate(c.id)
                      }}
                    >
                      {acceptTicket.isPending ? (
                        <Spinner size='sm' className='me-50' />
                      ) : (
                        <CheckSquare size={16} />
                      )}
                    </button>
                    <span className='course-comments__slot' aria-hidden='true' />
                  </>

                  <UncontrolledTooltip target={`accept-${c.id}`}>پذیرفتن</UncontrolledTooltip>
                </Fragment>
              )}
            </div>
          </td>
        </tr>
      </Fragment>
    ))
  }

  return (
    <Card className='course-comments'>
      <CardTitle className='m-2 font-large-1' tag='h1'>
        لیست تیکت ها
      </CardTitle>
      <div className='course-comments__toolbar'>
        <div className='course-comments__size'>
          <Label for='comments-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='comments-size'
            type='select'
            value={pageSize}
            onChange={e => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            {PAGE_SIZES.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Input>

          <Col
            lg='8'
            className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
          >
            <div className='d-flex align-items-center'>
              <label htmlFor='search-invoice'>جستوجو</label>
              <Input
                id='search-invoice'
                className='ms-50 me-2 w-100'
                type='text'
                value={value}
                onChange={e => handleFilter(e.target.value)}
                placeholder='نام تیکت...'
              />
            </div>
          </Col>
        </div>
      </div>

      <div className='course-comments__table-wrap' style={{ opacity: isFetching && !isPending ? 0.6 : 1 }}>
        <Table hover responsive={false} className='course-comments__table mb-0'>
          <thead>
            <tr>
              <th>نام تیکت</th>
              <th>آیدی کاربر</th>
              <th>وضعیت</th>
              <th>آخرین بروزرسانی</th>
              <th className='text-center mx-auto' style={{ width: '200px' }}>
                عملیات
              </th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{tickets?.length} تیکت</small>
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
                {n}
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

export default Tickets

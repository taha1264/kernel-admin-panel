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
import { Edit, Eye, Trash } from 'react-feather'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getEvents } from '../utility/api/gat-data/GetEvents'
import EventsModal from '../@core/components/events/EventsModal'

import Avatar from '@components/avatar'
import { deleteEvents } from '../utility/api/delete/DeleteEvents'

const PAGE_SIZES = [10, 20, 50]

export const ActiveDeActiveEvents = row => {
  return row?.isPublished ? (
    <Badge color='light-success' pill>
      باز
    </Badge>
  ) : (
    <Badge color='light-danger' pill>
      بسته
    </Badge>
  )
}

export const eventStatus = row => {
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  const beginDate = new Date(row?.beginDate)
  beginDate.setHours(0, 0, 0, 0)

  return now < beginDate ? (
    <Badge color='light-warning' pill>
      پیش رو
    </Badge>
  ) : now.getTime() === beginDate.getTime() ? (
    <Badge color='light-success' pill>
      در حال برگزاری
    </Badge>
  ) : (
    <Badge color='light-secondary' pill>
      برگزار شده
    </Badge>
  )
}

const Events = () => {
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [modalTarget, setModalTarget] = useState(null)

  const [eventId, setEventId] = useState(null)
  const [modalType, setModalType] = useState('')

  const queryClient = useQueryClient()

  const {
    data: Events = [],
    isPending,
    isError,
    error,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['Events'],
    queryFn: ({ signal }) => getEvents({ signal }),
    retry: false
  })

  const [value, setValue] = useState('')
  const pageCount = Math.max(1, Math.ceil(Events.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = Events.slice((current - 1) * pageSize, current * pageSize).filter(item =>
    item.title.toLowerCase().includes(value.toLowerCase())
  )

  const handleFilter = val => {
    setValue(val)
  }

  const removeEvents = useMutation({
    mutationFn: deleteEvents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Events'] })
    }
  })

  const handleDelete = (id) => {
    removeEvents.mutate(id)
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

    if (Events?.length === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            رویدادی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <Fragment key={c.id}>
        <tr>
          <td className='fw-bold'>
            <div className='d-flex align-items-center'>
              <Avatar color='light-primary' img={c?.image} content={c.image} initials />
              <div className='d-flex flex-column ms-1'>
                <h6 className='mb-0 text-primary'>{c.title}</h6>
              </div>
            </div>
          </td>
          <td className='fw-bold'>
            {new Date(c.beginDate).toLocaleDateString('fa-IR-u-nu-latn', {
              year: 'numeric',
              month: 'long',
              day: '2-digit'
            })}
          </td>
          <td className='text-muted'>{ActiveDeActiveEvents(c)}</td>
          <td className='text-muted'>{eventStatus(c)}</td>
          <td>
            <div className='course-comments__actions'>
              <>
                <button
                  type='button'
                  id={`reply-${c.id}`}
                  aria-label='جزییات'
                  onClick={() => {
                    setModalTarget(c)
                    setEventId(c.id)
                    setModalType('detail')
                  }}
                >
                  <Eye size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`reply-${c.id}`}>مشاهده جزئیات</UncontrolledTooltip>

              <>
                <button
                  type='button'
                  disabled={removeEvents.isPending}
                  id={`delete-${c.id}`}
                  aria-label='حذف'
                  onClick={() => handleDelete(c.id)}
                >
                  <Trash size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`delete-${c.id}`}>حذف</UncontrolledTooltip>

              <>
                <button
                  type='button'
                  id={`edit-${c.id}`}
                  aria-label='ویرایش'
                  onClick={() => {
                    setModalTarget(c)
                    setEventId(c.id)
                    setModalType('edit')
                  }}
                >
                  <Edit size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`edit-${c.id}`}>ویرایش</UncontrolledTooltip>
            </div>
          </td>
        </tr>
      </Fragment>
    ))
  }

  return (
    <Card className='course-comments'>
      <CardTitle className='m-2 font-large-1' tag='h1'>
        لیست رویداد ها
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
                placeholder='نام رویداد...'
              />
            </div>
          </Col>
        </div>

        <Button
          onClick={() => {
            setModalTarget('open')
            setModalType('create')
          }}
          color='primary'
        >
          {' '}
          اضافه کردن رویداد{' '}
        </Button>
      </div>

      <div className='course-comments__table-wrap' style={{ opacity: isFetching && !isPending ? 0.6 : 1 }}>
        <Table hover responsive={false} className='course-comments__table mb-0'>
          <thead>
            <tr>
              <th>نام رویداد</th>
              <th>تاریخ شروع</th>
              <th>وضعبت انتشار</th>
              <th>وضعبت برگزاری</th>
              <th className='text-center mx-auto' style={{ width: '200px' }}>
                عملیات
              </th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{Events?.length} رویداد</small>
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

      <EventsModal
        isOpen={!!modalTarget}
        toggle={() => setModalTarget(null)}
        loading={isPending}
        modalType={modalType}
        setModalType={setModalType}
        eventsDetailsData={rows}
        eventId={eventId}
        setEventId={setEventId}
      />
    </Card>
  )
}

export default Events

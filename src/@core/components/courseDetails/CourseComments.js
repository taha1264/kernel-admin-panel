// ** React Imports
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import { Send, Check, Eye, Search } from 'react-feather'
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

// ** Components & Hooks
import CommentReplyModal from './CommentReplyModal'
import { getErrorMessage } from '../../../utility/api'
import { useCourseComments, useAcceptComment, useReplyToComment } from '../../../utility/hooks/useCourseComments'

// ** Styles
import './course-comments.scss'

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const CourseComments = () => {
  const { id: courseId } = useParams()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [replyTarget, setReplyTarget] = useState(null)

  const {
    data: comments = [],
    isPending,
    isError,
    error,
    isFetching,
    refetch
  } = useCourseComments(courseId, debouncedSearch)
  const acceptMutation = useAcceptComment(courseId)
  const replyMutation = useReplyToComment(courseId)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  const pageCount = Math.max(1, Math.ceil(comments.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = comments.slice((current - 1) * pageSize, current * pageSize)

  const handleReply = values => {
    replyMutation.mutate({ commentId: replyTarget.id, courseId, ...values }, { onSuccess: () => setReplyTarget(null) })
  }

  const isAccepting = commentId => acceptMutation.isPending && acceptMutation.variables === commentId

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

    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            دیدگاهی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <tr key={c.id}>
        <td className='fw-bold'>{c.author}</td>
        <td className='fw-bold'>{c.title}</td>
        <td className='text-muted'>{c.text}</td>
        <td>
          <Badge pill color={c.accepted ? 'light-success' : 'light-secondary'}>
            {c.accepted ? 'تایید شده' : 'در انتظار تایید'}
          </Badge>
        </td>
        <td>
          <div className='course-comments__actions'>
            <button type='button' id={`view-${c.id}`} aria-label='مشاهده'>
              <Eye size={16} />
            </button>

            {c.accepted ? (
              <>
                <button type='button' id={`reply-${c.id}`} aria-label='پاسخ' onClick={() => setReplyTarget(c)}>
                  <Send size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>
            ) : (
              <>
                <button
                  type='button'
                  id={`accept-${c.id}`}
                  aria-label='تایید دیدگاه'
                  disabled={isAccepting(c.id)}
                  onClick={() => acceptMutation.mutate(c.id)}
                >
                  {isAccepting(c.id) ? <Spinner size='sm' /> : <Check size={16} />}
                </button>
                <button type='button' id={`reply-${c.id}`} aria-label='پاسخ' onClick={() => setReplyTarget(c)}>
                  <Send size={16} />
                </button>
              </>
            )}

            <UncontrolledTooltip target={`reply-${c.id}`}>پاسخ</UncontrolledTooltip>
            {!c.accepted && <UncontrolledTooltip target={`accept-${c.id}`}>تایید دیدگاه</UncontrolledTooltip>}
            <UncontrolledTooltip target={`view-${c.id}`}>مشاهده</UncontrolledTooltip>
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <Card className='course-comments'>
      <div className='course-comments__toolbar'>
        <div className='course-comments__search'>
          <Label for='comments-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='comments-search'
              value={search}
              placeholder='جستجوی دیدگاه ها...'
              onChange={e => setSearch(e.target.value)}
            />
            <Search size={14} className='course-comments__search-icon' />
          </div>
        </div>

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
                {fa(s)}
              </option>
            ))}
          </Input>
        </div>
      </div>

      <div className='course-comments__table-wrap' style={{ opacity: isFetching && !isPending ? 0.6 : 1 }}>
        <Table hover responsive={false} className='course-comments__table mb-0'>
          <thead>
            <tr>
              <th>نویسنده</th>
              <th>عنوان دیدگاه</th>
              <th>متن دیدگاه</th>
              <th>وضعیت</th>
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{fa(comments.length)} دیدگاه</small>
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

      <CommentReplyModal
        isOpen={!!replyTarget}
        toggle={() => setReplyTarget(null)}
        onSubmit={handleReply}
        loading={replyMutation.isPending}
      />
    </Card>
  )
}

export default CourseComments

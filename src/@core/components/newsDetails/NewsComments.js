// ** React Imports
import { Fragment, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import CardAction from '@components/card-actions'

// ** Third Party
import { Send, MessageCircle } from 'react-feather'
import { Card, Input, Label, Table, Alert, Spinner, Button, UncontrolledTooltip, Collapse, Pagination, PaginationItem, PaginationLink } from 'reactstrap'

// ** Components & Hooks
import CommentReplyModal from '../comments/CommentReplyModal'
import { getErrorMessage } from '../../../utility/api'
import { useNewsComments, useReplyToComment } from '../../../utility/hooks/useNewsComments'

// ** Styles
import '../../../pages/courses/course-comments.scss'

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const NewsComments = () => {
  const params = useParams()

  const newsId = params.id

  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [replyTarget, setReplyTarget] = useState(null)

  const { data: comments = [], isPending, isError, error, isFetching, refetch } = useNewsComments(newsId)
  const replyMutation = useReplyToComment(newsId)

  const pageCount = Math.max(1, Math.ceil(comments.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = comments.slice((current - 1) * pageSize, current * pageSize)

  const handleReply = values => {
    replyMutation.mutate({ commentId: replyTarget.id, newsId, ...values }, { onSuccess: () => setReplyTarget(null) })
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

    if (comments?.length === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            دیدگاهی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <Fragment key={c.id}>
        <tr>
          <td className='fw-bold'>{c.author}</td>
          <td className='fw-bold'>{c.title}</td>
          <td className='text-muted'>{c.text}</td>
          <td>
            <div className='course-comments__actions'>
              <>
                <button type='button' id={`reply-${c.id}`} aria-label='پاسخ' onClick={() => setReplyTarget(c)}>
                  <Send size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`reply-${c.id}`}>پاسخ</UncontrolledTooltip>
            </div>
          </td>
        </tr>
      </Fragment>
    ))
  }

  return (
    <Card className='course-comments'>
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
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{comments?.length} بخش</small>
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

      <CommentReplyModal
        isOpen={!!replyTarget}
        toggle={() => setReplyTarget(null)}
        onSubmit={handleReply}
        loading={replyMutation.isPending}
      />
    </Card>
  )
}

export default NewsComments

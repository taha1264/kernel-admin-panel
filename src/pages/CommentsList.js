// ** React Imports
import { useEffect, useMemo, useState } from 'react'

// ** Third Party Components
import Select from 'react-select'
import toast from 'react-hot-toast'
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import { ChevronDown, MessageSquare, CheckCircle, Clock } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Card, CardBody, CardTitle, Row, Col, Input, Label, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import CommentReplyModal from '../@core/components/comments/CommentReplyModal'
import CommentDetailModal from '../@core/components/comments/CommentDetailModal'
import { getColumns } from '../@core/components/comments/columns'
import { getCommentsAdmin } from '../utility/api/gat-data/GetComments'
import { getCoursesAdmin } from '../utility/api/gat-data/GetCourses'
import { postAcceptComment } from '../utility/api/post/AcceptComment'
import { postReplyComment } from '../utility/api/post/ReplyComment'
import { mapComments, mapTeachersByCourse } from '../utility/mapComment'
import { assertOk, getErrorMessage } from '../utility/api'
import { selectThemeColors } from '@utils'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/react-select/_react-select.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'

const MAX_ROWS = 1000

const statusOptions = [
  { value: 'accepted', label: 'تایید شده' },
  { value: 'pending', label: 'در انتظار تایید' }
]

const toOptions = (list, key) =>
  [...new Set(list.map(item => item[key]).filter(Boolean))].map(name => ({ value: name, label: name }))

const FilterSelect = ({ id, label, placeholder, options, value, onChange }) => (
  <Col md='4' className='mb-1'>
    <Label className='form-label' for={id}>
      {label}
    </Label>
    <Select
      inputId={id}
      theme={selectThemeColors}
      isClearable
      className='react-select'
      classNamePrefix='select'
      placeholder={placeholder}
      noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
      options={options}
      value={value}
      onChange={onChange}
    />
  </Col>
)

const CustomHeader = ({ handleFilter, value, handlePerPage, rowsPerPage }) => (
  <div className='invoice-list-table-header w-100 py-2'>
    <Row>
      <Col lg='6' className='d-flex align-items-center px-0 px-lg-1'>
        <div className='d-flex align-items-center me-2'>
          <label htmlFor='rows-per-page'>نمایش</label>
          <Input
            type='select'
            id='rows-per-page'
            value={rowsPerPage}
            onChange={handlePerPage}
            className='form-control ms-50 pe-3'
          >
            <option value='10'>10</option>
            <option value='25'>25</option>
            <option value='50'>50</option>
          </Input>
        </div>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-comment'>جستجو</label>
          <Input
            id='search-comment'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='جستجوی دیدگاه...'
          />
        </div>
      </Col>
    </Row>
  </div>
)

const CustomPagination = ({ currentPage, rowsPerPage, rowCount, onChangePage }) => (
  <ReactPaginate
    nextLabel=''
    breakLabel='...'
    previousLabel=''
    pageCount={Math.ceil(rowCount / rowsPerPage) || 1}
    forcePage={currentPage - 1}
    onPageChange={page => onChangePage(page.selected + 1)}
    activeClassName='active'
    breakClassName='page-item'
    pageClassName='page-item'
    breakLinkClassName='page-link'
    nextLinkClassName='page-link'
    pageLinkClassName='page-link'
    nextClassName='page-item next'
    previousLinkClassName='page-link'
    previousClassName='page-item prev'
    containerClassName='pagination react-paginate justify-content-end p-1'
  />
)

const CommentsList = () => {
  // ** States
  const [value, setValue] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [resetPage, setResetPage] = useState(false)
  const [teacher, setTeacher] = useState(null)
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(null)
  const [detailTarget, setDetailTarget] = useState(null)
  const [replyTarget, setReplyTarget] = useState(null)

  const queryClient = useQueryClient()

  const backToFirstPage = () => setResetPage(prev => !prev)

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedValue(value.trim())
      backToFirstPage()
    }, 400)
    return () => clearTimeout(t)
  }, [value])

  // Data
  const commentParams = {
    PageNumber: 1,
    RowsOfPage: MAX_ROWS,
    SortingCol: 'DESC',
    SortType: 'InsertDate',
    Query: debouncedValue || undefined
  }

  const coursesList = useQuery({
    queryKey: ['coursesAdmin', 'forComments'],
    queryFn: ({ signal }) => getCoursesAdmin({ PageNumber: 1, RowsOfPage: MAX_ROWS }, { signal }),
    select: mapTeachersByCourse,
    staleTime: 5 * 60 * 1000
  })
  const teachersByCourse = coursesList.data

  const commentsList = useQuery({
    queryKey: ['comments', commentParams],
    queryFn: ({ signal }) => getCommentsAdmin(commentParams, { signal }),
    placeholderData: keepPreviousData
  })
  const comments = useMemo(
    () => mapComments(commentsList.data, teachersByCourse),
    [commentsList.data, teachersByCourse]
  )

  const allParams = { ...commentParams, Query: undefined }
  const allComments = useQuery({
    queryKey: ['comments', allParams],
    queryFn: ({ signal }) => getCommentsAdmin(allParams, { signal })
  })
  const allCommentsData = useMemo(() => mapComments(allComments.data), [allComments.data])

  const statValue = (query, count) =>
    query?.isPending ? 'درحال بارگزاری...' : query?.isError ? 'خطا در بارگزاری' : count

  const acceptedCount = allCommentsData.filter(comment => comment.accepted).length

  const teacherOptions = useMemo(() => toOptions(comments, 'teacher'), [comments])
  const userOptions = useMemo(() => toOptions(comments, 'author'), [comments])

  const visibleComments = comments.filter(comment => {
    if (teacher && comment.teacher !== teacher.value) return false
    if (user && comment.author !== user.value) return false
    if (status && comment.accepted !== (status.value === 'accepted')) return false
    return true
  })

  // Mutations
  const acceptComment = useMutation({
    mutationFn: async commentId => {
      const { data } = await postAcceptComment(commentId)
      return assertOk(data, 'تایید دیدگاه انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'دیدگاه تایید شد')
      queryClient.invalidateQueries({ queryKey: ['comments'] })
      setDetailTarget(prev => (prev ? { ...prev, accepted: true } : prev))
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const replyComment = useMutation({
    mutationFn: async variables => {
      const { data } = await postReplyComment(variables)
      return assertOk(data, 'ارسال پاسخ انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'پاسخ شما ثبت شد')
      queryClient.invalidateQueries({ queryKey: ['comments'] })
      setReplyTarget(null)
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const handleFilter = val => setValue(val)

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))
    backToFirstPage()
  }

  const onSelectFilter = setter => option => {
    setter(option)
    backToFirstPage()
  }

  const handleReply = values =>
    replyComment.mutate({ commentId: replyTarget.id, courseId: replyTarget.courseId, ...values })

  const columns = useMemo(
    () =>
      getColumns({
        onDetail: row => setDetailTarget(row),
        onAccept: row => acceptComment.mutate(row.id),
        onReply: row => setReplyTarget(row)
      }),
    []
  )

  const isAcceptingDetail = acceptComment.isPending && acceptComment.variables === detailTarget?.id

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<MessageSquare size={21} />}
            color='primary'
            stats={statValue(allComments, allCommentsData.length)}
            statTitle='مجموع دیدگاه ها'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<CheckCircle size={21} />}
            color='success'
            stats={statValue(allComments, acceptedCount)}
            statTitle='دیدگاه های تایید شده'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<Clock size={21} />}
            color='secondary'
            stats={statValue(allComments, allCommentsData.length - acceptedCount)}
            statTitle='در انتظار تایید'
          />
        </Col>
      </Row>

      <Card>
        <CardBody>
          <h4 className='mb-1'>فیلتر ها</h4>
          <Row>
            <FilterSelect
              id='filter-teacher'
              label='استاد'
              placeholder='انتخاب استاد'
              options={teacherOptions}
              value={teacher}
              onChange={onSelectFilter(setTeacher)}
            />
            <FilterSelect
              id='filter-user'
              label='کاربران'
              placeholder='انتخاب کاربر'
              options={userOptions}
              value={user}
              onChange={onSelectFilter(setUser)}
            />
            <FilterSelect
              id='filter-status'
              label='وضعیت'
              placeholder='انتخاب وضعیت'
              options={statusOptions}
              value={status}
              onChange={onSelectFilter(setStatus)}
            />
          </Row>
        </CardBody>
      </Card>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست دیدگاه ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={visibleComments}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationResetDefaultPage={resetPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>
                {commentsList?.isError ? getErrorMessage(commentsList.error) : 'دیدگاهی پیدا نشد'}
              </div>
            }
            subHeaderComponent={
              <CustomHeader
                value={value}
                rowsPerPage={rowsPerPage}
                handleFilter={handleFilter}
                handlePerPage={handlePerPage}
              />
            }
          />
          {commentsList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <CommentDetailModal
        comment={detailTarget}
        isOpen={!!detailTarget}
        toggle={() => setDetailTarget(null)}
        accepting={isAcceptingDetail}
        onAccept={row => acceptComment.mutate(row.id)}
        onReply={row => {
          setDetailTarget(null)
          setReplyTarget(row)
        }}
      />

      <CommentReplyModal
        isOpen={!!replyTarget}
        toggle={() => setReplyTarget(null)}
        onSubmit={handleReply}
        loading={replyComment.isPending}
      />
    </div>
  )
}

export default CommentsList

// ** React Imports
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

// ** Third Party Components
import Select from 'react-select'
import toast from 'react-hot-toast'
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import { ChevronDown, BookOpen, CheckCircle, MinusCircle, XCircle } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Card, CardBody, CardTitle, Row, Col, Input, Label, Button, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getColumns, getCourseStatus } from '../@core/components/courses/columns'
import { getCoursesAdmin } from '../utility/api/gat-data/GetCourses'
import { putActiveAndDeActiveCourse } from '../utility/api/put/ActiveDeActiveCourse'
import { assertOk, getErrorMessage } from '../utility/api'
import { selectThemeColors } from '@utils'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/react-select/_react-select.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'

const statusOptions = [
  { value: 'فعال', label: 'فعال' },
  { value: 'غیرفعال', label: 'غیرفعال' },
  { value: 'منقضی', label: 'منقضی' }
]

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
        <Button tag={Link} to='/courses/Add' color='primary'>
          ساخت دوره جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-course'>جستجو</label>
          <Input
            id='search-course'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='عنوان دوره...'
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

const CoursesList = () => {
  // States
  const [value, setValue] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [sort, setSort] = useState({ col: 'startTime', type: 'desc' })
  const [status, setStatus] = useState(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedValue(value.trim())
      setCurrentPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [value])

  // Data
  const params = {
    PageNumber: currentPage,
    RowsOfPage: rowsPerPage,
    SortingCol: sort.col,
    SortType: sort.type,
    Query: debouncedValue || undefined
  }

  const coursesList = useQuery({
    queryKey: ['coursesAdmin', params],
    queryFn: ({ signal }) => getCoursesAdmin(params, { signal }),
    placeholderData: keepPreviousData
  })
  const coursesData = coursesList?.data?.data?.courseDtos ?? []
  const totalCount = coursesList?.data?.data?.totalCount ?? 0

  const countParams = { PageNumber: 1, RowsOfPage: 1 }
  const courseCount = useQuery({
    queryKey: ['coursesAdmin', countParams],
    queryFn: () => getCoursesAdmin(countParams)
  })

  const allCoursesParams = { RowsOfPage: courseCount?.data?.data?.totalCount ?? undefined }
  const allCourses = useQuery({
    queryKey: ['coursesAdmin', allCoursesParams],
    queryFn: () => getCoursesAdmin(allCoursesParams),
    enabled: !!allCoursesParams.RowsOfPage
  })
  const allCoursesData = allCourses?.data?.data?.courseDtos ?? []

  const statValue = (query, count) =>
    query?.isPending ? 'درحال بارگزاری...' : query?.isError ? 'خطا در بارگزاری' : count

  const countByStatus = name => allCoursesData.filter(course => getCourseStatus(course) === name).length

  const visibleCourses = status ? coursesData.filter(course => getCourseStatus(course) === status.value) : coursesData

  // Mutations
  const changeActive = useMutation({
    mutationFn: async body => {
      const { data } = await putActiveAndDeActiveCourse(body)
      return assertOk(data, 'تغییر وضعیت دوره انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'تغییرات اعمال شد')
      queryClient.invalidateQueries({ queryKey: ['coursesAdmin'] })
      queryClient.invalidateQueries({ queryKey: ['courseDetail'] })
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const handleFilter = val => setValue(val)

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))
    setCurrentPage(1)
  }

  const handleStatus = option => {
    setStatus(option)
    setCurrentPage(1)
  }

  const handleSort = (column, sortDirection) => {
    if (!column.sortField) return
    setSort({ col: column.sortField, type: sortDirection })
    setCurrentPage(1)
  }

  const columns = useMemo(() => getColumns(row => changeActive.mutate({ id: row.courseId, active: !row.active })), [])

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<BookOpen size={21} />}
            color='primary'
            stats={statValue(courseCount, courseCount?.data?.data?.totalCount)}
            statTitle='مجموع دوره ها'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<CheckCircle size={21} />}
            color='success'
            stats={statValue(allCourses, countByStatus('فعال'))}
            statTitle='دوره های فعال'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<MinusCircle size={21} />}
            color='secondary'
            stats={statValue(allCourses, countByStatus('غیرفعال'))}
            statTitle='دوره های غیر فعال'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<XCircle size={21} />}
            color='danger'
            stats={statValue(allCourses, countByStatus('منقضی'))}
            statTitle='دوره های منقضی'
          />
        </Col>
      </Row>

      <Card>
        <CardBody>
          <h4 className='mb-1'>فیلتر ها</h4>
          <Row>
            <FilterSelect
              id='filter-status'
              label='وضعیت'
              placeholder='انتخاب وضعیت'
              options={statusOptions}
              value={status}
              onChange={handleStatus}
            />
          </Row>
        </CardBody>
      </Card>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست دوره ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            sortServer
            paginationServer
            subHeader={true}
            columns={columns}
            responsive={true}
            onSort={handleSort}
            data={visibleCourses}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationTotalRows={totalCount}
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>
                {coursesList?.isError ? getErrorMessage(coursesList.error) : 'دوره‌ای پیدا نشد'}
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
          {coursesList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default CoursesList

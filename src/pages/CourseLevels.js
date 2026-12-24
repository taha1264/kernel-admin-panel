// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, Layers } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getCourseLevels } from '../utility/api/gat-data/GetCourseLevel'
import { postAddCourseLevel } from '../utility/api/post/AddCourseLevel'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import CourseLevelFormModal from '../@core/components/courseLevels/CourseLevelFormModal'
import { getColumns } from '../@core/components/courseLevels/columns'

const CustomHeader = ({ handleFilter, value, handlePerPage, rowsPerPage, onAdd }) => (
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
        <Button color='primary' onClick={onAdd}>
          سطح جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-course-level'>جستجو</label>
          <Input
            id='search-course-level'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام سطح...'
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

const CourseLevels = () => {
  // ** States
  const [value, setValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)

  const queryClient = useQueryClient()

  // Data
  const levelsList = useQuery({
    queryKey: ['course-levels'],
    queryFn: ({ signal }) => getCourseLevels({ signal }),
    placeholderData: keepPreviousData
  })
  const rawLevels = levelsList?.data?.data
  const allLevels = Array.isArray(rawLevels) ? rawLevels : rawLevels?.data ?? []

  const levelsData = useMemo(
    () => allLevels.filter(l => (l.levelName || '').toLowerCase().includes(value.trim().toLowerCase())),
    [allLevels, value]
  )

  // Mutations
  const onMutationSuccess = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['course-levels'] })
    closeModal()
  }

  const addLevel = useMutation({
    mutationFn: postAddCourseLevel,
    onSuccess: () => onMutationSuccess('سطح دوره جدید ثبت شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const openAdd = () => setModalOpen(true)

  function closeModal() {
    setModalOpen(false)
  }

  const handleSubmit = values => addLevel.mutate({ levelName: values.name })

  const handleFilter = val => {
    setValue(val)
    setCurrentPage(1)
  }

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))
    setCurrentPage(1)
  }

  const columns = useMemo(() => getColumns(), [])

  const statValue = count =>
    levelsList?.isPending ? 'درحال بارگزاری...' : levelsList?.isError ? 'خطا در بارگزاری' : count

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<Layers size={21} />}
            color='primary'
            stats={statValue(allLevels.length)}
            statTitle='تعداد سطح ها'
          />
        </Col>
      </Row>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            مدیریت سطح دوره ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={levelsData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>{levelsList?.isError ? getErrorMessage(levelsList.error) : 'سطحی پیدا نشد'}</div>
            }
            subHeaderComponent={
              <CustomHeader
                value={value}
                rowsPerPage={rowsPerPage}
                handleFilter={handleFilter}
                handlePerPage={handlePerPage}
                onAdd={openAdd}
              />
            }
          />
          {levelsList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <CourseLevelFormModal isOpen={modalOpen} toggle={closeModal} onSubmit={handleSubmit} loading={addLevel.isPending} />
    </div>
  )
}

export default CourseLevels
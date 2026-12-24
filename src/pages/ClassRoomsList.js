// ** React Imports
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, BookOpen } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getClassRooms } from '../utility/api/gat-data/GetClassRooms'
import { postAddClassRoom } from '../utility/api/post/AddClassRoom'
import { putEditClassRoom } from '../utility/api/put/EditClassRoom'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import ClassRoomFormModal from '../@core/components/classrooms/ClassRoomFormModal'
import { getColumns } from '../@core/components/classrooms/columns'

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
          کلاس جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-classroom'>جستجو</label>
          <Input
            id='search-classroom'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام کلاس...'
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

const ClassRoomsList = () => {
  // ** States
  const [value, setValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const queryClient = useQueryClient()
  const navigate = useNavigate()

  // Data
  const classRoomsList = useQuery({
    queryKey: ['classrooms'],
    queryFn: ({ signal }) => getClassRooms({ signal }),
    placeholderData: keepPreviousData
  })
  const rawClassRooms = classRoomsList?.data?.data
  const allClassRooms = Array.isArray(rawClassRooms) ? rawClassRooms : rawClassRooms?.data ?? []

  const classRoomsData = useMemo(
    () => allClassRooms.filter(c => (c.classRoomName || '').toLowerCase().includes(value.trim().toLowerCase())),
    [allClassRooms, value]
  )

  // Mutations
  const onMutationSuccess = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['classrooms'] })
    closeModal()
  }

  const addClassRoom = useMutation({
    mutationFn: postAddClassRoom,
    onSuccess: () => onMutationSuccess('کلاس جدید ثبت شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const editClassRoom = useMutation({
    mutationFn: putEditClassRoom,
    onSuccess: () => onMutationSuccess('کلاس ویرایش شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const openAdd = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = classRoom => {
    setEditTarget(classRoom)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSubmit = values => {
    const payload = {
      classRoomName: values.name,
      capacity: Number(values.capacity),
      buildingId: values.building?.value
    }

    if (editTarget) {
      editClassRoom.mutate({ id: editTarget.id, ...payload })
    } else {
      addClassRoom.mutate(payload)
    }
  }

  const handleFilter = val => {
    setValue(val)
    setCurrentPage(1)
  }

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))
    setCurrentPage(1)
  }

  const columns = useMemo(() => getColumns(openEdit, navigate), [navigate])

  const statValue = count =>
    classRoomsList?.isPending ? 'درحال بارگزاری...' : classRoomsList?.isError ? 'خطا در بارگزاری' : count

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<BookOpen size={21} />}
            color='primary'
            stats={statValue(allClassRooms.length)}
            statTitle='تعداد کلاس ها'
          />
        </Col>
      </Row>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست کلاس ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={classRoomsData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>{classRoomsList?.isError ? getErrorMessage(classRoomsList.error) : 'کلاسی پیدا نشد'}</div>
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
          {classRoomsList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <ClassRoomFormModal
        isOpen={modalOpen}
        toggle={closeModal}
        classRoom={editTarget}
        onSubmit={handleSubmit}
        loading={addClassRoom.isPending || editClassRoom.isPending}
      />
    </div>
  )
}

export default ClassRoomsList
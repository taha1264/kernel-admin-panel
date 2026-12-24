// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, Activity } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getStatuses } from '../utility/api/gat-data/GetStatus'
import { postAddStatus } from '../utility/api/post/AddStatus'
import { putEditStatus } from '../utility/api/put/EditStatus'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import StatusFormModal from '../@core/components/statuses/StatusFormModal'
import { getColumns } from '../@core/components/statuses/columns'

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
          وضعیت جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-status'>جستجو</label>
          <Input
            id='search-status'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام وضعیت...'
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

const Statuses = () => {
  // ** States
  const [value, setValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const queryClient = useQueryClient()

  // Data
  const statusesList = useQuery({
    queryKey: ['statuses'],
    queryFn: ({ signal }) => getStatuses({ signal }),
    placeholderData: keepPreviousData
  })
  const rawStatuses = statusesList?.data?.data
  const allStatuses = Array.isArray(rawStatuses) ? rawStatuses : rawStatuses?.data ?? []

  const statusesData = useMemo(
    () =>
      allStatuses
        .filter(s => (s.statusName || '').toLowerCase().includes(value.trim().toLowerCase()))
        .sort((a, b) => (a.statusNumber ?? 0) - (b.statusNumber ?? 0)),
    [allStatuses, value]
  )

  // Mutations
  const onMutationSuccess = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['statuses'] })
    closeModal()
  }

  const addStatus = useMutation({
    mutationFn: postAddStatus,
    onSuccess: () => onMutationSuccess('وضعیت جدید ثبت شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const editStatus = useMutation({
    mutationFn: putEditStatus,
    onSuccess: () => onMutationSuccess('وضعیت ویرایش شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const openAdd = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = status => {
    setEditTarget(status)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSubmit = values => {
    const payload = {
      statusName: values.name,
      statusNumber: Number(values.number),
      describe: values.describe
    }

    if (editTarget) {
      editStatus.mutate({ id: editTarget.id, ...payload })
    } else {
      addStatus.mutate(payload)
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

  const columns = useMemo(() => getColumns(openEdit), [])

  const statValue = count =>
    statusesList?.isPending ? 'درحال بارگزاری...' : statusesList?.isError ? 'خطا در بارگزاری' : count

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<Activity size={21} />}
            color='primary'
            stats={statValue(allStatuses.length)}
            statTitle='تعداد وضعیت ها'
          />
        </Col>
      </Row>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            مدیریت وضعیت دوره ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={statusesData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>{statusesList?.isError ? getErrorMessage(statusesList.error) : 'وضعیتی پیدا نشد'}</div>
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
          {statusesList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <StatusFormModal
        isOpen={modalOpen}
        toggle={closeModal}
        status={editTarget}
        onSubmit={handleSubmit}
        loading={addStatus.isPending || editStatus.isPending}
      />
    </div>
  )
}

export default Statuses
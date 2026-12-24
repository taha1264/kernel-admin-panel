// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, BookOpen, CheckCircle, XCircle } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getTerms } from '../utility/api/gat-data/GetTerms'
import { postAddTerm } from '../utility/api/post/AddTerm'
import { putEditTerm } from '../utility/api/put/EditTerm'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import TermFormModal from '../@core/components/Terms/TermFormModal'
import { getColumns } from '../@core/components/Terms/columns'

const toISO = date => (date ? new Date(date).toISOString() : null)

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
          ساخت ترم جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-term'>جستجو</label>
          <Input
            id='search-term'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام ترم...'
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

const TermsList = () => {
  // ** States
  const [value, setValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const queryClient = useQueryClient()

  // Data
  const termsList = useQuery({
    queryKey: ['terms'],
    queryFn: ({ signal }) => getTerms({ signal }),
    placeholderData: keepPreviousData
  })
  const rawTerms = termsList?.data?.data
  const allTerms = Array.isArray(rawTerms) ? rawTerms : rawTerms?.data ?? rawTerms?.terms ?? []

  const termsData = useMemo(
    () =>
      allTerms
        .filter(t => (t.termName || '').toLowerCase().includes(value.trim().toLowerCase()))
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate)),
    [allTerms, value]
  )

  // Mutations
  const onMutationSuccess = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['terms'] })
    closeModal()
  }

  const addTerm = useMutation({
    mutationFn: postAddTerm,
    onSuccess: () => onMutationSuccess('ترم جدید ساخته شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const editTerm = useMutation({
    mutationFn: putEditTerm,
    onSuccess: () => onMutationSuccess('ترم ویرایش شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const openAdd = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = term => {
    setEditTarget(term)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSubmit = values => {
    if (editTarget) {
      editTerm.mutate({
        id: editTarget.id,
        termName: values.name,
        startDate: toISO(values.startDate),
        endDate: toISO(values.endDate),
        expire: !!editTarget.expire
      })
    } else {
      addTerm.mutate({
        termName: values.name,
        departmentId: values.department?.value,
        startDate: toISO(values.startDate),
        endDate: toISO(values.endDate)
      })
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
    termsList?.isPending ? 'درحال بارگزاری...' : termsList?.isError ? 'خطا در بارگزاری' : count

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<BookOpen size={21} />}
            color='primary'
            stats={statValue(allTerms.length)}
            statTitle='مجموع ترم ها'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<CheckCircle size={21} />}
            color='success'
            stats={statValue(allTerms.filter(t => !t.expire).length)}
            statTitle='ترم های فعال'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<XCircle size={21} />}
            color='danger'
            stats={statValue(allTerms.filter(t => t.expire).length)}
            statTitle='ترم های منقضی'
          />
        </Col>
      </Row>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست ترم ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={termsData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>{termsList?.isError ? getErrorMessage(termsList.error) : 'ترمی پیدا نشد'}</div>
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
          {termsList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <TermFormModal
        isOpen={modalOpen}
        toggle={closeModal}
        term={editTarget}
        onSubmit={handleSubmit}
        loading={addTerm.isPending || editTerm.isPending}
      />
    </div>
  )
}

export default TermsList

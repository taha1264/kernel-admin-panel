// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, Cpu } from 'react-feather'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { getAdminTechnologies } from '../utility/api/gat-data/GetTechnology'
import { postAddTechnology } from '../utility/api/post/AddTechnology'
import { putEditTechnology } from '../utility/api/put/EditTechnology'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import TechnologyFormModal from '../@core/components/technologies/TechnologyFormModal'
import TechnologyDetailModal from '../@core/components/technologies/TechnologyDetailModal'
import { getColumns } from '../@core/components/technologies/columns'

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
          تکنولوژی جدید
        </Button>
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-technology'>جستجو</label>
          <Input
            id='search-technology'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام تکنولوژی...'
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

const Technologies = () => {
  // ** States
  const [value, setValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [detailTarget, setDetailTarget] = useState(null)

  const queryClient = useQueryClient()

  // Data
  const technologiesList = useQuery({
    queryKey: ['technologies'],
    queryFn: ({ signal }) => getAdminTechnologies({ signal }),
    placeholderData: keepPreviousData
  })
  const rawTechnologies = technologiesList?.data?.data
  const allTechnologies = Array.isArray(rawTechnologies) ? rawTechnologies : rawTechnologies?.data ?? []

  const technologiesData = useMemo(
    () => allTechnologies.filter(t => (t.techName || '').toLowerCase().includes(value.trim().toLowerCase())),
    [allTechnologies, value]
  )

  // Mutations
  const onMutationSuccess = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['technologies'] })
    closeModal()
  }

  const addTechnology = useMutation({
    mutationFn: postAddTechnology,
    onSuccess: () => onMutationSuccess('تکنولوژی جدید ثبت شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const editTechnology = useMutation({
    mutationFn: putEditTechnology,
    onSuccess: () => onMutationSuccess('تکنولوژی ویرایش شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const openAdd = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = technology => {
    setDetailTarget(null)
    setEditTarget(technology)
    setModalOpen(true)
  }

  const openDetail = technology => setDetailTarget(technology)

  function closeModal() {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSubmit = values => {
    const payload = {
      techName: values.name,
      describe: values.describe,
      iconAddress: values.iconAddress || null,
      parentId: values.parentId ? Number(values.parentId) : null
    }

    if (editTarget) {
      editTechnology.mutate({ id: editTarget.id, ...payload })
    } else {
      addTechnology.mutate(payload)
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

  const columns = useMemo(() => getColumns(openEdit, openDetail), [])

  const statValue = count =>
    technologiesList?.isPending ? 'درحال بارگزاری...' : technologiesList?.isError ? 'خطا در بارگزاری' : count

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<Cpu size={21} />}
            color='primary'
            stats={statValue(allTechnologies.length)}
            statTitle='تعداد تکنولوژی ها'
          />
        </Col>
      </Row>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            مدیریت تکنولوژی دوره ها
          </CardTitle>
          <DataTable
            noHeader
            pagination
            subHeader={true}
            columns={columns}
            responsive={true}
            data={technologiesData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>
                {technologiesList?.isError ? getErrorMessage(technologiesList.error) : 'تکنولوژی پیدا نشد'}
              </div>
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
          {technologiesList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <TechnologyFormModal
        isOpen={modalOpen}
        toggle={closeModal}
        technology={editTarget}
        onSubmit={handleSubmit}
        loading={addTechnology.isPending || editTechnology.isPending}
      />

      <TechnologyDetailModal
        isOpen={!!detailTarget}
        toggle={() => setDetailTarget(null)}
        technology={detailTarget}
        onEdit={openEdit}
      />
    </div>
  )
}

export default Technologies
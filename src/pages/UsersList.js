// ** React Imports
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

// ** Third Party Components
import Select from 'react-select'
import ReactPaginate from 'react-paginate'
import DataTable from 'react-data-table-component'
import { ChevronDown, Users, UserCheck, UserX } from 'react-feather'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Card, CardBody, CardTitle, Row, Col, Input, Label, Button, Spinner } from 'reactstrap'

// ** Components & Utils
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import UserAccessModal from '../@core/components/users/UserAccessModal'
import { getColumns } from '../@core/components/users/columns'
import { getUsersList } from '../utility/api/gat-data/GetUsers'
import { getAllUsers } from '../utility/api/gat-data/GetProfile'
import { getErrorMessage } from '../utility/api'
import { selectThemeColors } from '@utils'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/react-select/_react-select.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'

const statusOptions = [
  { value: 'active', label: 'فعال' },
  { value: 'inactive', label: 'غیرفعال' }
]

const deleteOptions = [
  { value: 'deleted', label: 'حذف شده' },
  { value: 'notDeleted', label: 'حذف نشده' }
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
        {/* <Button color='primary'>اضافه کردن کاربر</Button> */}
      </Col>
      <Col
        lg='6'
        className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
      >
        <div className='d-flex align-items-center'>
          <label htmlFor='search-user'>جستجو</label>
          <Input
            id='search-user'
            className='ms-50 me-2 w-100'
            type='text'
            value={value}
            onChange={e => handleFilter(e.target.value)}
            placeholder='نام یا ایمیل کاربر...'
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

const UsersList = () => {
  // States
  const [value, setValue] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [role, setRole] = useState(null)
  const [status, setStatus] = useState(null)
  const [deleted, setDeleted] = useState(null)
  const [accessUser, setAccessUser] = useState(null)

  const navigate = useNavigate()
  const columns = useMemo(() => getColumns(setAccessUser, navigate), [navigate])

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
    SortingCol: 'DESC',
    SortType: 'InsertDate',
    Query: debouncedValue || undefined,
    roleId: role?.value,
    IsActiveUser: status ? status.value === 'active' : undefined,
    IsDeletedUser: deleted ? deleted.value === 'deleted' : undefined
  }

  const usersList = useQuery({
    queryKey: ['users', params],
    queryFn: ({ signal }) => getUsersList(params, { signal }),
    placeholderData: keepPreviousData
  })
  const usersData = usersList?.data?.data?.listUser ?? []
  const totalCount = usersList?.data?.data?.totalCount ?? 0
  const roleOptions = (usersList?.data?.data?.roles ?? []).map(r => ({ value: r.id, label: r.name }))

  const allUsers = useQuery({ queryKey: ['allUsers'], queryFn: getAllUsers })

  const activeUsersParams = { PageNumber: 1, RowsOfPage: 1, IsActiveUser: true }
  const activeUsers = useQuery({
    queryKey: ['users', activeUsersParams],
    queryFn: () => getUsersList(activeUsersParams)
  })

  const inactiveUsersParams = { PageNumber: 1, RowsOfPage: 1, IsActiveUser: false }
  const inactiveUsers = useQuery({
    queryKey: ['users', inactiveUsersParams],
    queryFn: () => getUsersList(inactiveUsersParams)
  })

  const statValue = (query, count) =>
    query?.isPending ? 'درحال بارگزاری...' : query?.isError ? 'خطا در بارگزاری' : count

  // Handlers
  const handleFilter = val => setValue(val)

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))
    setCurrentPage(1)
  }

  const onFilter = setter => val => {
    setter(val)
    setCurrentPage(1)
  }

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<Users size={21} />}
            color='primary'
            stats={statValue(allUsers, allUsers?.data?.data?.totalCount)}
            statTitle='مجموع کاربران'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<UserCheck size={21} />}
            color='success'
            stats={statValue(activeUsers, activeUsers?.data?.data?.totalCount)}
            statTitle='کاربران فعال'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<UserX size={21} />}
            color='danger'
            stats={statValue(inactiveUsers, inactiveUsers?.data?.data?.totalCount)}
            statTitle='کاربران غیر فعال'
          />
        </Col>
      </Row>

      <Card>
        <CardBody>
          <h4 className='mb-1'>فیلتر ها</h4>
          <Row>
            <FilterSelect
              id='filter-role'
              label='نقش'
              placeholder='انتخاب نقش'
              options={roleOptions}
              value={role}
              onChange={onFilter(setRole)}
            />
            <FilterSelect
              id='filter-status'
              label='وضعیت'
              placeholder='انتخاب وضعیت'
              options={statusOptions}
              value={status}
              onChange={onFilter(setStatus)}
            />
            <FilterSelect
              id='filter-deleted'
              label='حذف'
              placeholder='انتخاب حذف'
              options={deleteOptions}
              value={deleted}
              onChange={onFilter(setDeleted)}
            />
          </Row>
        </CardBody>
      </Card>

      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست کاربران
          </CardTitle>
          <DataTable
            noHeader
            pagination
            paginationServer
            subHeader={true}
            columns={columns}
            responsive={true}
            data={usersData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            paginationTotalRows={totalCount}
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            paginationComponent={CustomPagination}
            noDataComponent={
              <div className='p-3'>{usersList?.isError ? getErrorMessage(usersList.error) : 'کاربری پیدا نشد'}</div>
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
          {usersList?.isPending && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      <UserAccessModal isOpen={!!accessUser} toggle={() => setAccessUser(null)} user={accessUser} />
    </div>
  )
}

export default UsersList

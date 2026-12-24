// ** React Imports
import { Link } from 'react-router-dom'
import { useState } from 'react'

// ** Third Party Components
import ReactPaginate from 'react-paginate'
import { ChevronDown, FileText, UserCheck, FilePlus, FileMinus } from 'react-feather'
import DataTable from 'react-data-table-component'

// ** Reactstrap Imports
import { Button, Input, Row, Col, Card, CardTitle, Spinner } from 'reactstrap'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'
import { columns } from '../@core/components/news/columns'
import { useQuery } from '@tanstack/react-query'
import { getAdminNewsListRoleAdmin } from '../utility/api/gat-data/GetNews'
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'

const CustomHeader = ({ handleFilter, value, handlePerPage, rowsPerPage }) => {
  return (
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
          <Button tag={Link} to='/news/newsAdd' color='primary'>
            ساخت مقاله جدید
          </Button>
        </Col>
        <Col
          lg='6'
          className='actions-right d-flex align-items-center justify-content-lg-end flex-lg-nowrap flex-wrap mt-lg-0 mt-1 pe-lg-1 p-0'
        >
          <div className='d-flex align-items-center'>
            <label htmlFor='search-invoice'>جستوجو</label>
            <Input
              id='search-invoice'
              className='ms-50 me-2 w-100'
              type='text'
              value={value}
              onChange={e => handleFilter(e.target.value)}
              placeholder='عنوان مقاله...'
            />
          </div>
        </Col>
      </Row>
    </div>
  )
}

const NewsList = () => {
  // ** States
  const [value, setValue] = useState('')
  const [sort, setSort] = useState('')
  const [sortColumn, setSortColumn] = useState('id')
  const [currentPage, setCurrentPage] = useState(1)
  const [statusValue, setStatusValue] = useState(true)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const params = {
    PageNumber: currentPage ?? undefined,
    RowsOfPage: rowsPerPage ?? undefined,
    Query: value ?? undefined,
    SortingCol: sortColumn ?? undefined,
    SortType: sort ?? undefined
    // IsActive: statusValue ?? undefined,
  }

  const newsAdminList = useQuery({
    queryKey: ['newsAdminList', params],
    queryFn: () => getAdminNewsListRoleAdmin(params)
  })
  const newsData = newsAdminList?.data?.data?.news

  const allNewsParams = {
    RowsOfPage: newsAdminList?.data?.data?.totalCount ?? undefined
  }
  const allNewsAdmin = useQuery({
    queryKey: ['newsAdminList', allNewsParams],
    queryFn: () => getAdminNewsListRoleAdmin(allNewsParams),
    enabled: !!allNewsParams?.RowsOfPage
  })
  const allNewsData = allNewsAdmin?.data?.data?.news

  const handleFilter = val => {
    setValue(val)
  }

  const handlePerPage = e => {
    setRowsPerPage(parseInt(e.target.value))

    setRowsPerPage(parseInt(e.target.value))
  }

  const handleStatusValue = e => {
    setStatusValue(e.target.value)
    setRowsPerPage(rowsPerPage)
    statusValue(e.target.value)
  }

  const handlePagination = page => {
    setCurrentPage(page.selected + 1)

    setCurrentPage(page.selected + 1)
  }

  const CustomPagination = () => {
    const count = Number((newsAdminList?.data?.data?.totalCount / rowsPerPage).toFixed(0))

    return (
      <ReactPaginate
        nextLabel=''
        breakLabel='...'
        previousLabel=''
        pageCount={count || 1}
        activeClassName='active'
        breakClassName='page-item'
        pageClassName={'page-item'}
        breakLinkClassName='page-link'
        nextLinkClassName={'page-link'}
        pageLinkClassName={'page-link'}
        nextClassName={'page-item next'}
        previousLinkClassName={'page-link'}
        previousClassName={'page-item prev'}
        onPageChange={page => handlePagination(page)}
        forcePage={currentPage !== 0 ? currentPage - 1 : 0}
        containerClassName={'pagination react-paginate justify-content-end p-1'}
      />
    )
  }

  const dataToRender = () => {
    const filters = {
      q: value,
      status: statusValue
    }

    const isFiltered = Object.keys(filters).some(function (k) {
      return filters[k].length > 0
    })

    if (newsData?.length > 0) {
      return newsData
    } else if (newsData?.length === 0 && isFiltered) {
      return []
    } else {
      return newsData?.slice(0, rowsPerPage)
    }
  }

  const handleSort = (column, sortDirection) => {
    setSort(sortDirection)
    setSortColumn(column.sortField)
  }

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        {/* Stats With Icons Horizontal */}
        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<FileText size={21} />}
            color='primary'
            stats={
              newsAdminList?.isPending
                ? 'درحال بارگزاری...'
                : newsAdminList?.isError
                ? 'خطا در بارگزاری'
                : newsAdminList?.data?.data?.totalCount
            }
            statTitle='مجموع اخبار و مقالات'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<FilePlus size={21} />}
            color='primary'
            stats={
              allNewsAdmin?.isPending
                ? 'درحال بارگزاری...'
                : allNewsAdmin?.isError
                ? 'خطا در بارگزاری'
                : allNewsData?.filter(news => news?.active && news)?.length
            }
            statTitle='اخبار و مقالات فعال'
          />
        </Col>

        <Col lg='4' sm='6'>
          <StatsHorizontal
            icon={<FileMinus size={21} />}
            color='primary'
            stats={
              allNewsAdmin?.isPending
                ? 'درحال بارگزاری...'
                : allNewsAdmin?.isError
                ? 'خطا در بارگزاری'
                : allNewsData?.filter(news => !news?.active && news)?.length
            }
            statTitle='اخبار و مقالات غیر فعال'
          />
        </Col>
      </Row>
      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            لیست مقاله ها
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
            data={dataToRender()}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            defaultSortField='invoiceId'
            paginationDefaultPage={currentPage}
            paginationComponent={CustomPagination}
            subHeaderComponent={
              <CustomHeader
                value={value}
                statusValue={statusValue}
                rowsPerPage={rowsPerPage}
                handleFilter={handleFilter}
                handlePerPage={handlePerPage}
                handleStatusValue={handleStatusValue}
              />
            }
          />
          {newsAdminList?.isPending && (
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

export default NewsList

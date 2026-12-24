import { Fragment, useEffect, useState } from 'react'
import { getErrorMessage } from '../utility/api'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardTitle,
  Col,
  Input,
  Label,
  Pagination,
  PaginationItem,
  PaginationLink,
  Spinner,
  Table,
  UncontrolledTooltip
} from 'reactstrap'
import { Edit, Eye, MessageCircle, Send } from 'react-feather'
import { useQuery } from '@tanstack/react-query'
import { getDepartment, getDepartmentDetails } from '../utility/api/gat-data/GetDepartment'
import DepartmentModal from '../@core/components/Department/DepartmentModal'

const PAGE_SIZES = [10, 20, 50]

export const ActiveDeActiveBuildings = row => {
  return row?.active ? (
    <Badge color='light-success' pill>
      فعال
    </Badge>
  ) : (
    <Badge color='light-danger' pill>
      غیرفعال
    </Badge>
  )
}

const Department = () => {
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [modalTarget, setModalTarget] = useState(null)

  const [departmentId, setDepartment] = useState(null)
  const [modalType, setModalType] = useState('')

  const {
    data: departments = [],
    isPending,
    isError,
    error,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['department'],
    queryFn: ({ signal }) => getDepartment({ signal }),
    retry: false
  })

  const [value, setValue] = useState('')
  const pageCount = Math.max(1, Math.ceil(departments.length / pageSize))
  const current = Math.min(page, pageCount)

  const handleFilter = val => {
    setValue(val)
  }

  const rows = departments
    .slice((current - 1) * pageSize, current * pageSize)
    .filter(item => item.title.toLowerCase().includes(value.toLowerCase()))

  // const departmentDetails = useQuery({
  //   queryKey: ['departmentDetails', departmentId],
  //   queryFn: () => getDepartmentDetails(departmentId),
  //   enabled: departmentId ? true : false
  // })

  // <<  useless  >>

  // useEffect(() => {
  //   setDepartmentDetailsData(departmentDetails?.data?.data)
  // }, [departmentDetails?.data])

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

    if (departments?.length === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            ساختمانی پیدا نشد
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <Fragment key={c.id}>
        <tr>
          <td className='fw-bold'>{c.title}</td>
          <td className='fw-bold'>{c.buildingName}</td>
          <td className='fw-bold'>{c.floor}</td>
          <td className='text-muted'>{ActiveDeActiveBuildings(c)}</td>
          <td>
            <div className='course-comments__actions'>
              <>
                <button
                  type='button'
                  id={`reply-${c.id}`}
                  aria-label='جزییات'
                  onClick={() => {
                    setModalTarget(c)
                    setDepartment(c.id)
                    setModalType('detail')
                  }}
                >
                  <Eye size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`reply-${c.id}`}>مشاهده جزئیات</UncontrolledTooltip>

              <>
                <button
                  type='button'
                  id={`edit-${c.id}`}
                  aria-label='ویرایش'
                  onClick={() => {
                    setModalTarget(c)
                    setDepartment(c.id)
                    setModalType('edit')
                  }}
                >
                  <Edit size={16} />
                </button>
                <span className='course-comments__slot' aria-hidden='true' />
              </>

              <UncontrolledTooltip target={`edit-${c.id}`}>ویرایش</UncontrolledTooltip>
            </div>
          </td>
        </tr>
      </Fragment>
    ))
  }

  return (
    <Card className='course-comments'>
      <CardTitle className='m-2 font-large-1' tag='h1'>
        لیست بخش ها
      </CardTitle>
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
                {s}
              </option>
            ))}
          </Input>

          <Col
            lg='8'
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
                placeholder='نام بخش...'
              />
            </div>
          </Col>
        </div>

        <Button
          onClick={() => {
            setModalTarget('open')
            setModalType('create')
          }}
          color='primary'
        >
          {' '}
          اضافه کردن بخش{' '}
        </Button>
      </div>

      <div className='course-comments__table-wrap' style={{ opacity: isFetching && !isPending ? 0.6 : 1 }}>
        <Table hover responsive={false} className='course-comments__table mb-0'>
          <thead>
            <tr>
              <th>نام بخش</th>
              <th>نام ساختمان</th>
              <th>طبقه</th>
              <th>وضعبت ساختمان</th>
              <th className='text-center mx-auto' style={{ width: '200px' }}>
                عملیات
              </th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{departments?.length} بخش</small>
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

      <DepartmentModal
        isOpen={!!modalTarget}
        toggle={() => setModalTarget(null)}
        loading={isPending}
        modalType={modalType}
        setModalType={setModalType}
        departmentDetailsData={rows}
        departmentId={departmentId}
        setDepartment={setDepartment}
      />
    </Card>
  )
}

export default Department

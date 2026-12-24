// ** React Imports
import { useState } from 'react'

// ** Third Party
import { Edit } from 'react-feather'
import {
  Card,
  Input,
  Label,
  Table,
  Alert,
  Spinner,
  Button,
  UncontrolledTooltip,
  Pagination,
  PaginationItem,
  PaginationLink
} from 'reactstrap'

// ** Components & Hooks
import { getErrorMessage } from '../utility/api'

// ** Styles
import '../@core/components/courseDetails/course-comments.scss'
import toast from 'react-hot-toast'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addCategoryToNews, editCategoryToNews, gatNewsCategoryList } from '../utility/NewsCategoryApi'
import NewsCategoryModal from '../@core/components/newsCategory/NewsCategoryModal'

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const NewsCategory = () => {
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [addCatTarget, setAddCatTarget] = useState(null)
  const [editInfo, setEditInfo] = useState(null)

  const {
    data: category = [],
    isPending,
    isError,
    error,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['newsCategory'],
    queryFn: ({ signal }) => gatNewsCategoryList({ signal }),
    placeholderData: keepPreviousData
  })

  const total = category?.data?.length ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pageCount)
  const rows = category?.data?.slice((current - 1) * pageSize, current * pageSize)

  const queryClient = useQueryClient()

  const categoryForNews = useMutation({
    mutationFn: addCategoryToNews,
    onSuccess: () => {
      toast.success('عملیات با موفقیت انجام شد')
      queryClient.invalidateQueries({ queryKey: ['newsCategory'] })
      setAddCatTarget(null)
      setEditInfo(null)
    }
  })

  const editCategoryForNews = useMutation({
    mutationFn: editCategoryToNews,
    onSuccess: () => {
      toast.success('عملیات با موفقیت انجام شد')
      queryClient.invalidateQueries({ queryKey: ['newsCategory'] })
      setAddCatTarget(null)
      setEditInfo(null)
    }
  })

  const handleAdd = values => {
    const formData = new FormData()

    formData.append('CategoryName', values.categoryName)
    formData.append('GoogleTitle', values.googleTitle)
    formData.append('GoogleDescribe', values.googleDescribe)

    if (values.picture instanceof File) formData.append('Image', values.picture)
    if (values.iconAddress) formData.append('IconAddress', values.iconAddress)
    if (values.iconName) formData.append('IconName', values.iconName)

    if (editInfo?.id) {
      formData.append('Id', editInfo.id)
      editCategoryForNews.mutate(formData)
    } else {
      categoryForNews.mutate(formData)
    }
  }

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

    if (total === 0) {
      return (
        <tr>
          <td colSpan={5} className='text-center text-muted py-4'>
            مثل اینکه لیست خالیه
          </td>
        </tr>
      )
    }

    return rows.map(c => (
      <tr key={c.id}>
        <td className='fw-bold'>{c.categoryName}</td>
        <td className='fw-bold'>{c.googleTitle}</td>
        <td className='text-muted'>{c.GoogleDescribe}</td>
        <td>
          <div className='course-comments__actions'>
            <>
              <button
                type='button'
                id={`reply-${c.id}`}
                aria-label='ویرایش'
                onClick={() => {
                  setAddCatTarget(c)
                  setEditInfo(c)
                }}
              >
                <Edit size={16} />
              </button>
              <span className='course-comments__slot' aria-hidden='true' />
            </>

            <UncontrolledTooltip target={`reply-${c.id}`}>ویرایش</UncontrolledTooltip>
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <Card className='course-comments'>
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
                {fa(s)}
              </option>
            ))}
          </Input>
        </div>

        <Button
          onClick={() => {
            setAddCatTarget(true)
            setEditInfo(null)
          }}
          color='primary'
        >
          اضافه کردن
        </Button>
      </div>

      <div className='course-comments__table-wrap' style={{ opacity: isFetching && !isPending ? 0.6 : 1 }}>
        <Table hover responsive={false} className='course-comments__table mb-0'>
          <thead>
            <tr>
              <th>نام دسته بندی</th>
              <th>عنوان گوگل</th>
              <th>توضیحات گوگل</th>
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </Table>
      </div>

      <div className='course-comments__footer'>
        <small className='text-muted'>{total} بخش</small>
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

      <NewsCategoryModal
        isOpen={!!addCatTarget}
        toggle={() => {
          setAddCatTarget(null)
          setEditInfo(null)
        }}
        onSubmit={handleAdd}
        loading={categoryForNews.isPending || editCategoryForNews.isPending}
        editInfo={editInfo}
      />
    </Card>
  )
}

export default NewsCategory
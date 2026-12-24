// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import Select from 'react-select'
import { Edit, Search } from 'react-feather'
import {
  Card,
  Form,
  Input,
  Label,
  Table,
  Alert,
  Button,
  Modal,
  ModalBody,
  ModalHeader,
  ModalFooter,
  Spinner,
  Pagination,
  PaginationItem,
  PaginationLink,
  UncontrolledTooltip
} from 'reactstrap'

// ** Components & Hooks
import Sidebar from '@components/sidebar'
import { selectThemeColors } from '@utils'
import { getErrorMessage } from '../../../utility/api'
import {
  useAddAssistant,
  useAssistants,
  useUpdateAssistant,
  useUserOptions
} from '../../../utility/hooks/useCourseAssistants'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'
import './course-assistants.scss'

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')
const formatDate = d => {
  const date = new Date(d)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('fa-IR')
}

const UserSelect = ({ idPrefix, value, onChange, options, isLoading, isError, error, onRetry, hasError }) => (
  <div className='mb-1'>
    <Label for={`${idPrefix}-user`} className='form-label'>
      انتخاب کاربر <span className='text-danger'>*</span>
    </Label>
    {isError ? (
      <Alert color='danger' className='mb-0'>
        <div className='alert-body d-flex justify-content-between align-items-center'>
          <span>{getErrorMessage(error)}</span>
          <Button size='sm' color='danger' outline onClick={onRetry}>
            تلاش مجدد
          </Button>
        </div>
      </Alert>
    ) : (
      <Select
        inputId={`${idPrefix}-user`}
        className={`react-select ${hasError ? 'is-invalid' : ''}`}
        classNamePrefix='select'
        theme={selectThemeColors}
        isClearable={false}
        isLoading={isLoading}
        options={options}
        value={value}
        placeholder='انتخاب کاربر'
        noOptionsMessage={() => 'کاربری پیدا نشد'}
        loadingMessage={() => 'در حال دریافت کاربران...'}
        menuPortalTarget={document.body}
        styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
        onChange={onChange}
      />
    )}
    {hasError && !isError && <div className='text-danger mt-25 small'>انتخاب کاربر الزامی است</div>}
  </div>
)

const CourseAssistants = () => {
  const { id: courseId } = useParams()
  const { data: assistants = [], isPending, isError, error, isFetching, refetch } = useAssistants(courseId)
  const { mutate: addAssistant, isPending: isAdding } = useAddAssistant(courseId)
  const { mutate: updateAssistant, isPending: isUpdating } = useUpdateAssistant(courseId)

  const [addOpen, setAddOpen] = useState(false)
  const [addUser, setAddUser] = useState(null)
  const [addInvalid, setAddInvalid] = useState(false)

  const [editing, setEditing] = useState(null)
  const [editUser, setEditUser] = useState(null)
  const [editInvalid, setEditInvalid] = useState(false)

  const users = useUserOptions(addOpen || !!editing)

  const openAdd = () => {
    setAddUser(null)
    setAddInvalid(false)
    setAddOpen(true)
  }

  const openEdit = a => {
    setEditUser({ value: a.userId, label: a.name })
    setEditInvalid(false)
    setEditing(a)
  }

  const submitAdd = e => {
    e.preventDefault()
    if (!addUser) return setAddInvalid(true)

    addAssistant({ courseId, userId: addUser.value }, { onSuccess: () => setAddOpen(false) })
  }

  const submitEdit = e => {
    e.preventDefault()
    if (!editUser) return setEditInvalid(true)

    updateAssistant({ id: editing.id, courseId, userId: editUser.value }, { onSuccess: () => setEditing(null) })
  }

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return assistants
    return assistants.filter(s =>
      [s.name, s.course].some(v =>
        String(v || '')
          .toLowerCase()
          .includes(q)
      )
    )
  }, [assistants, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  return (
    <Card className='course-assistants'>
      <div className='course-assistants__toolbar'>
        <div className='course-assistants__search'>
          <Label for='assistants-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='assistants-search'
              value={search}
              placeholder='جستجوی دستیاران...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-assistants__search-icon' />
          </div>
          <Button color='primary' onClick={openAdd}>
            افزودن دستیار
          </Button>
        </div>

        <div className='course-assistants__size'>
          <Label for='assistants-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='assistants-size'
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
      </div>

      <div className='course-assistants__table-wrap'>
        <Table hover responsive={false} className='course-assistants__table mb-0'>
          <thead>
            <tr>
              <th>نام دستیار</th>
              <th>نام دوره</th>
              <th>تاریخ ثبت حساب</th>
              <th className='text-end'>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr>
                <td colSpan={4} className='text-center py-4'>
                  <Spinner color='primary' />
                </td>
              </tr>
            )}
            {!isPending && isError && (
              <tr>
                <td colSpan={4} className='py-2'>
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
            )}
            {!isPending && !isError && rows.length === 0 && (
              <tr>
                <td colSpan={4} className='text-center text-muted py-4'>
                  دستیاری پیدا نشد
                </td>
              </tr>
            )}
            {!isPending &&
              !isError &&
              rows.map(s => (
                <tr key={s.id}>
                  <td className='fw-bold'>{s.name}</td>
                  <td className='fw-bold'>{s.course}</td>
                  <td className='fw-bold'>{formatDate(s.registeredAt)}</td>
                  <td>
                    <div className='course-assistants__actions'>
                      <button
                        type='button'
                        id={`edit-assistant-${s.id}`}
                        aria-label='ویرایش دستیار'
                        onClick={() => openEdit(s)}
                      >
                        <Edit size={16} />
                      </button>
                      <UncontrolledTooltip target={`edit-assistant-${s.id}`}>ویرایش</UncontrolledTooltip>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      <div className='course-assistants__footer'>
        <small className='text-muted'>{fa(filtered.length)} دستیار</small>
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
                {fa(n)}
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

      <Sidebar open={addOpen} title='دستیار جدید' toggleSidebar={() => !isAdding && setAddOpen(false)}>
        <Form onSubmit={submitAdd} noValidate>
          <UserSelect
            idPrefix='add-assistant'
            value={addUser}
            options={users.data || []}
            isLoading={users.isPending}
            isError={users.isError}
            error={users.error}
            onRetry={users.refetch}
            hasError={addInvalid}
            onChange={opt => {
              setAddUser(opt)
              setAddInvalid(false)
            }}
          />
          <div className='d-flex gap-1 mt-2'>
            <Button type='submit' color='primary' disabled={isAdding}>
              {isAdding ? <Spinner size='sm' /> : 'ثبت'}
            </Button>
            <Button type='button' color='secondary' outline disabled={isAdding} onClick={() => setAddOpen(false)}>
              انصراف
            </Button>
          </div>
        </Form>
      </Sidebar>

      <Modal isOpen={!!editing} toggle={() => !isUpdating && setEditing(null)} centered>
        <Form onSubmit={submitEdit} noValidate>
          <ModalHeader toggle={() => !isUpdating && setEditing(null)}>ویرایش دستیار</ModalHeader>
          <ModalBody>
            <UserSelect
              idPrefix='edit-assistant'
              value={editUser}
              options={users.data || []}
              isLoading={users.isPending}
              isError={users.isError}
              error={users.error}
              onRetry={users.refetch}
              hasError={editInvalid}
              onChange={opt => {
                setEditUser(opt)
                setEditInvalid(false)
              }}
            />
          </ModalBody>
          <ModalFooter>
            <Button type='submit' color='primary' disabled={isUpdating}>
              {isUpdating ? <Spinner size='sm' /> : 'ذخیره تغییرات'}
            </Button>
            <Button type='button' color='secondary' outline disabled={isUpdating} onClick={() => setEditing(null)}>
              انصراف
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </Card>
  )
}

export default CourseAssistants

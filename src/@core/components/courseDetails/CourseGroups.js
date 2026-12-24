// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import { Edit, Trash2, Search, Video } from 'react-feather'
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
  FormFeedback,
  Pagination,
  PaginationItem,
  PaginationLink,
  UncontrolledTooltip
} from 'reactstrap'

// ** Components & Hooks
import Sidebar from '@components/sidebar'
import { getMeetLink } from '../../../utility/meetLink'
import { getErrorMessage } from '../../../utility/api'
import { useAddGroup, useDeleteGroup, useGroups, useUpdateGroup } from '../../../utility/hooks/useCourseGroupsTab'
import { useSendMeetNotification } from '../../../utility/hooks/useMeetNotification'

// ** Styles
import './course-groups.scss'

const EMPTY_FORM = { name: '', capacity: '' }

const validate = form => {
  const errors = {}
  const capacity = Number(form.capacity)

  if (!form.name.trim()) errors.name = 'نام گروه الزامی است'
  if (!String(form.capacity).trim()) errors.capacity = 'ظرفیت گروه الزامی است'
  else if (!Number.isInteger(capacity) || capacity < 1) errors.capacity = 'ظرفیت باید یک عدد صحیح بزرگ‌تر از صفر باشد'

  return errors
}

const GroupFields = ({ form, errors, onChange, idPrefix }) => (
  <>
    <div className='mb-1'>
      <Label for={`${idPrefix}-name`} className='form-label'>
        نام گروه <span className='text-danger'>*</span>
      </Label>
      <Input
        id={`${idPrefix}-name`}
        value={form.name}
        invalid={!!errors.name}
        placeholder='نام گروه را وارد کنید'
        onChange={e => onChange({ ...form, name: e.target.value })}
      />
      <FormFeedback>{errors.name}</FormFeedback>
    </div>
    <div className='mb-1'>
      <Label for={`${idPrefix}-capacity`} className='form-label'>
        ظرفیت گروه <span className='text-danger'>*</span>
      </Label>
      <Input
        id={`${idPrefix}-capacity`}
        type='number'
        min={1}
        value={form.capacity}
        invalid={!!errors.capacity}
        placeholder='ظرفیت گروه را وارد کنید'
        onChange={e => onChange({ ...form, capacity: e.target.value })}
      />
      <FormFeedback>{errors.capacity}</FormFeedback>
    </div>
  </>
)

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const CourseGroups = () => {
  const { id: courseId } = useParams()
  const { data: groups = [], isPending, isError, error, isFetching, refetch } = useGroups(courseId)
  const { mutate: addGroup, isPending: isAdding } = useAddGroup(courseId)
  const { mutate: updateGroup, isPending: isUpdating } = useUpdateGroup(courseId)
  const { mutate: removeGroup, isPending: isDeleting } = useDeleteGroup(courseId)
  const { mutate: sendMeetNotification, isPending: isSendingMeet } = useSendMeetNotification(courseId)

  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState(EMPTY_FORM)
  const [addErrors, setAddErrors] = useState({})

  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [editErrors, setEditErrors] = useState({})

  const [deleting, setDeleting] = useState(null)

  const openAdd = () => {
    setAddForm(EMPTY_FORM)
    setAddErrors({})
    setAddOpen(true)
  }

  const openEdit = g => {
    setEditForm({ name: g.name || '', capacity: String(g.capacity ?? '') })
    setEditErrors({})
    setEditing(g)
  }

  const submitAdd = e => {
    e.preventDefault()
    const errs = validate(addForm)
    setAddErrors(errs)
    if (Object.keys(errs).length) return

    addGroup(
      { courseId, name: addForm.name.trim(), capacity: Number(addForm.capacity) },
      { onSuccess: () => setAddOpen(false) }
    )
  }

  const submitEdit = e => {
    e.preventDefault()
    const errs = validate(editForm)
    setEditErrors(errs)
    if (Object.keys(errs).length) return

    updateGroup(
      { id: editing.id, courseId, name: editForm.name.trim(), capacity: Number(editForm.capacity) },
      { onSuccess: () => setEditing(null) }
    )
  }

  const confirmDelete = () => removeGroup({ id: deleting.id }, { onSettled: () => setDeleting(null) })

  const startMeet = g => {
    window.open(getMeetLink(courseId, g.id), '_blank')
    sendMeetNotification({ group: g })
  }

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return groups
    return groups.filter(g => [g.name, g.teacher].some(v => (v || '').toLowerCase().includes(q)))
  }, [groups, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  return (
    <Card className='course-groups'>
      <div className='course-groups__toolbar'>
        <div className='course-groups__search'>
          <Label for='groups-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='groups-search'
              value={search}
              placeholder='جستجوی گروه‌ها...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-groups__search-icon' />
          </div>
          <Button color='primary' onClick={openAdd}>
            افزودن گروه
          </Button>
        </div>

        <div className='course-groups__size'>
          <Label for='groups-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='groups-size'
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

      {/* table */}
      <div className='course-groups__table-wrap'>
        <Table hover responsive={false} className='course-groups__table mb-0'>
          <thead>
            <tr>
              <th>گروه</th>
              <th>نام استاد</th>
              <th>ظرفیت گروه</th>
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
                  گروهی پیدا نشد
                </td>
              </tr>
            )}
            {!isPending &&
              !isError &&
              rows.map(g => (
                <tr key={g.id}>
                  <td className='fw-bold'>{g.name}</td>
                  <td className='fw-bold'>{g.teacher}</td>
                  <td className='fw-bold'>{fa(g.capacity)}</td>
                  <td>
                    <div className='course-groups__actions'>
                      <button
                        type='button'
                        id={`meet-group-${g.id}`}
                        aria-label='شروع میت'
                        disabled={isSendingMeet}
                        onClick={() => startMeet(g)}
                      >
                        <Video size={16} />
                      </button>
                      <button
                        type='button'
                        id={`edit-group-${g.id}`}
                        aria-label='ویرایش گروه'
                        onClick={() => openEdit(g)}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type='button'
                        id={`delete-group-${g.id}`}
                        aria-label='حذف گروه'
                        className='is-danger'
                        onClick={() => setDeleting(g)}
                      >
                        <Trash2 size={16} />
                      </button>
                      <UncontrolledTooltip target={`meet-group-${g.id}`}>شروع میت</UncontrolledTooltip>
                      <UncontrolledTooltip target={`edit-group-${g.id}`}>ویرایش</UncontrolledTooltip>
                      <UncontrolledTooltip target={`delete-group-${g.id}`}>حذف</UncontrolledTooltip>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      <div className='course-groups__footer'>
        <small className='text-muted'>{fa(filtered.length)} گروه</small>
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

      <Sidebar open={addOpen} title='گروه جدید' toggleSidebar={() => !isAdding && setAddOpen(false)}>
        <Form onSubmit={submitAdd} noValidate>
          <GroupFields form={addForm} errors={addErrors} onChange={setAddForm} idPrefix='add-group' />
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
          <ModalHeader toggle={() => !isUpdating && setEditing(null)}>ویرایش گروه</ModalHeader>
          <ModalBody>
            <GroupFields form={editForm} errors={editErrors} onChange={setEditForm} idPrefix='edit-group' />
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

      <Modal isOpen={!!deleting} toggle={() => !isDeleting && setDeleting(null)} centered>
        <ModalHeader toggle={() => !isDeleting && setDeleting(null)}>حذف گروه</ModalHeader>
        <ModalBody>
          آیا از حذف گروه <span className='fw-bold'>{deleting?.name}</span> مطمئن هستید؟
        </ModalBody>
        <ModalFooter>
          <Button color='danger' disabled={isDeleting} onClick={confirmDelete}>
            {isDeleting ? <Spinner size='sm' /> : 'حذف'}
          </Button>
          <Button color='secondary' outline disabled={isDeleting} onClick={() => setDeleting(null)}>
            انصراف
          </Button>
        </ModalFooter>
      </Modal>
    </Card>
  )
}

export default CourseGroups
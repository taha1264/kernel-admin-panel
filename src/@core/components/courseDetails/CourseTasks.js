// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
import Select from 'react-select'
import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'
import { Edit, Eye, Search } from 'react-feather'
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
import { selectThemeColors } from '@utils'
import { getErrorMessage } from '../../../utility/api'
import { useAssistants } from '../../../utility/hooks/useCourseAssistants'
import { useAddTask, useTasks, useUpdateTask } from '../../../utility/hooks/useCourseTasks'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'
import './course-tasks.scss'

const PAGE_SIZES = [10, 20, 50]
const EMPTY_FORM = { assistant: null, title: '', description: '', date: null }

const fa = n => Number(n).toLocaleString('fa-IR')
const formatDate = d => {
  const date = new Date(d)
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
}

const startOfDay = d => {
  const date = new Date(d)
  date.setHours(0, 0, 0, 0)
  return date
}
const parseDate = d => {
  const date = new Date(d)
  return Number.isNaN(date.getTime()) ? null : date
}

const validate = form => {
  const errors = {}
  if (!form.assistant) errors.assistant = 'انتخاب دستیار الزامی است'
  if (!form.title.trim()) errors.title = 'عنوان وظیفه الزامی است'
  if (!form.description.trim()) errors.description = 'توضیحات وظیفه الزامی است'
  if (!form.date) errors.date = 'تاریخ وظیفه الزامی است'
  return errors
}

const TaskFields = ({ form, errors, onChange, options, idPrefix }) => (
  <>
    <div className='mb-1'>
      <Label for={`${idPrefix}-assistant`} className='form-label'>
        انتخاب دستیار <span className='text-danger'>*</span>
      </Label>
      <Select
        inputId={`${idPrefix}-assistant`}
        className={`react-select ${errors.assistant ? 'is-invalid' : ''}`}
        classNamePrefix='select'
        theme={selectThemeColors}
        isClearable={false}
        options={options}
        value={form.assistant}
        placeholder='انتخاب دستیار'
        noOptionsMessage={() => 'دستیاری برای این دوره ثبت نشده است'}
        menuPortalTarget={document.body}
        styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
        onChange={opt => onChange({ ...form, assistant: opt })}
      />
      {errors.assistant && <div className='text-danger mt-25 small'>{errors.assistant}</div>}
    </div>
    <div className='mb-1'>
      <Label for={`${idPrefix}-title`} className='form-label'>
        عنوان وظیفه <span className='text-danger'>*</span>
      </Label>
      <Input
        id={`${idPrefix}-title`}
        value={form.title}
        invalid={!!errors.title}
        placeholder='عنوان وظیفه'
        onChange={e => onChange({ ...form, title: e.target.value })}
      />
      <FormFeedback>{errors.title}</FormFeedback>
    </div>
    <div className='mb-1'>
      <Label for={`${idPrefix}-description`} className='form-label'>
        توضیحات وظیفه <span className='text-danger'>*</span>
      </Label>
      <Input
        id={`${idPrefix}-description`}
        type='textarea'
        rows={3}
        value={form.description}
        invalid={!!errors.description}
        placeholder='توضیحات وظیفه'
        onChange={e => onChange({ ...form, description: e.target.value })}
      />
      <FormFeedback>{errors.description}</FormFeedback>
    </div>
    <div className='mb-1'>
      <Label for={`${idPrefix}-date`} className='form-label'>
        تاریخ وظیفه <span className='text-danger'>*</span>
      </Label>
      <DatePicker
        id={`${idPrefix}-date`}
        calendar={persian}
        locale={persian_fa}
        value={form.date}
        onChange={date => onChange({ ...form, date: date ? date.toDate() : null })}
        inputClass={`form-control ${errors.date ? 'is-invalid' : ''}`}
        containerStyle={{ width: '100%' }}
        placeholder='تاریخ را انتخاب کنید'
        portal
        zIndex={9999}
      />
      {errors.date && <div className='text-danger small mt-50'>{errors.date}</div>}
    </div>
  </>
)

const CourseTasks = () => {
  const { id: courseId } = useParams()
  const assistantsQuery = useAssistants(courseId)
  const tasksQuery = useTasks()
  const { mutate: addTask, isPending: isAdding } = useAddTask()
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask()

  const isPending = assistantsQuery.isPending || tasksQuery.isPending
  const isError = assistantsQuery.isError || tasksQuery.isError
  const error = assistantsQuery.error || tasksQuery.error
  const isFetching = assistantsQuery.isFetching || tasksQuery.isFetching
  const refetch = () => {
    assistantsQuery.refetch()
    tasksQuery.refetch()
  }

  const assistantOptions = useMemo(
    () => (assistantsQuery.data || []).map(a => ({ value: a.id, label: a.name })),
    [assistantsQuery.data]
  )
  const tasks = useMemo(() => {
    const ids = new Set((assistantsQuery.data || []).map(a => a.id))
    return (tasksQuery.data || []).filter(t => ids.has(t.assistanceId))
  }, [assistantsQuery.data, tasksQuery.data])

  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState(EMPTY_FORM)
  const [addErrors, setAddErrors] = useState({})

  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [editErrors, setEditErrors] = useState({})

  const [viewing, setViewing] = useState(null)

  const openAdd = () => {
    setAddForm(EMPTY_FORM)
    setAddErrors({})
    setAddOpen(true)
  }

  const openEdit = t => {
    setEditForm({
      assistant: assistantOptions.find(o => o.value === t.assistanceId) || {
        value: t.assistanceId,
        label: t.assistant
      },
      title: t.title || '',
      description: t.description || '',
      date: parseDate(t.date)
    })
    setEditErrors({})
    setEditing(t)
  }

  const toPayload = form => ({
    assistanceId: form.assistant.value,
    title: form.title.trim(),
    description: form.description.trim(),
    date: startOfDay(form.date).toISOString()
  })

  const submitAdd = e => {
    e.preventDefault()
    const errs = validate(addForm)
    setAddErrors(errs)
    if (Object.keys(errs).length) return

    addTask(toPayload(addForm), { onSuccess: () => setAddOpen(false) })
  }

  const submitEdit = e => {
    e.preventDefault()
    const errs = validate(editForm)
    setEditErrors(errs)
    if (Object.keys(errs).length) return

    updateTask({ id: editing.id, ...toPayload(editForm) }, { onSuccess: () => setEditing(null) })
  }

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return tasks
    return tasks.filter(s =>
      [s.title, s.assistant].some(v =>
        String(v || '')
          .toLowerCase()
          .includes(q)
      )
    )
  }, [tasks, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  return (
    <Card className='course-tasks'>
      <div className='course-tasks__toolbar'>
        <div className='course-tasks__search'>
          <Label for='tasks-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='tasks-search'
              value={search}
              placeholder='جستجوی وظایف...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-tasks__search-icon' />
          </div>
          <Button color='primary' onClick={openAdd}>
            افزودن وظیفه
          </Button>
        </div>

        <div className='course-tasks__size'>
          <Label for='tasks-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='tasks-size'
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

      <div className='course-tasks__table-wrap'>
        <Table hover responsive={false} className='course-tasks__table mb-0'>
          <thead>
            <tr>
              <th>عنوان وظیفه</th>
              <th>نام دستیار</th>
              <th>تاریخ وظیفه</th>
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
                  وظیفه‌ای پیدا نشد
                </td>
              </tr>
            )}
            {!isPending &&
              !isError &&
              rows.map(s => (
                <tr key={s.id}>
                  <td className='fw-bold'>{s.title}</td>
                  <td className='fw-bold'>{s.assistant}</td>
                  <td className='fw-bold'>{formatDate(s.date)}</td>
                  <td>
                    <div className='course-tasks__actions'>
                      <button
                        type='button'
                        id={`view-task-${s.id}`}
                        aria-label='مشاهده وظیفه'
                        onClick={() => setViewing(s)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type='button'
                        id={`edit-task-${s.id}`}
                        aria-label='ویرایش وظیفه'
                        onClick={() => openEdit(s)}
                      >
                        <Edit size={16} />
                      </button>
                      <UncontrolledTooltip target={`view-task-${s.id}`}>مشاهده</UncontrolledTooltip>
                      <UncontrolledTooltip target={`edit-task-${s.id}`}>ویرایش</UncontrolledTooltip>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      <div className='course-tasks__footer'>
        <small className='text-muted'>{fa(filtered.length)} وظیفه</small>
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

      <Sidebar open={addOpen} title='وظیفه جدید' toggleSidebar={() => !isAdding && setAddOpen(false)}>
        <Form onSubmit={submitAdd} noValidate>
          <TaskFields
            form={addForm}
            errors={addErrors}
            onChange={setAddForm}
            options={assistantOptions}
            idPrefix='add-task'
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
          <ModalHeader toggle={() => !isUpdating && setEditing(null)}>ویرایش وظیفه</ModalHeader>
          <ModalBody>
            <TaskFields
              form={editForm}
              errors={editErrors}
              onChange={setEditForm}
              options={assistantOptions}
              idPrefix='edit-task'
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

      <Modal isOpen={!!viewing} toggle={() => setViewing(null)} centered>
        <ModalHeader toggle={() => setViewing(null)}>جزئیات وظیفه</ModalHeader>
        <ModalBody>
          <div className='mb-2'>
            <small className='text-muted d-block mb-25'>عنوان وظیفه</small>
            <span className='fw-bold'>{viewing?.title}</span>
          </div>
          <div className='mb-2'>
            <small className='text-muted d-block mb-25'>توضیحات وظیفه</small>
            <span style={{ whiteSpace: 'pre-wrap' }}>{viewing?.description}</span>
          </div>
          <div>
            <small className='text-muted d-block mb-25'>تاریخ وظیفه</small>
            <span className='fw-bold'>{viewing ? formatDate(viewing.date) : ''}</span>
          </div>
        </ModalBody>
      </Modal>
    </Card>
  )
}

export default CourseTasks

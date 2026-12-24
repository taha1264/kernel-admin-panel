// ** React Imports
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

// ** Third Party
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
  FormFeedback,
  Pagination,
  PaginationItem,
  PaginationLink,
  UncontrolledTooltip
} from 'reactstrap'

// ** Components & Hooks
import Sidebar from '@components/sidebar'
import { getErrorMessage } from '../../../utility/api'
import { useAddSocial, useCourseSocials, useUpdateSocial } from '../../../utility/hooks/useCourseSocials'

// ** Styles
import './course-socials.scss'

const EMPTY_FORM = { name: '', link: '' }
const isHttpUrl = v => /^https?:\/\/\S+$/i.test(v)

const SocialFields = ({ form, errors, onChange, idPrefix }) => (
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
      <Label for={`${idPrefix}-link`} className='form-label'>
        لینک گروه <span className='text-danger'>*</span>
      </Label>
      <Input
        id={`${idPrefix}-link`}
        dir='ltr'
        value={form.link}
        invalid={!!errors.link}
        placeholder='https://t.me/...'
        onChange={e => onChange({ ...form, link: e.target.value })}
      />
      <FormFeedback>{errors.link}</FormFeedback>
    </div>
  </>
)

const validate = form => {
  const errors = {}
  if (!form.name.trim()) errors.name = 'نام گروه الزامی است'
  if (!form.link.trim()) errors.link = 'لینک گروه الزامی است'
  else if (!isHttpUrl(form.link.trim())) errors.link = 'لینک باید با http:// یا https:// شروع شود'
  return errors
}

const PAGE_SIZES = [10, 20, 50]
const fa = n => Number(n).toLocaleString('fa-IR')

const CourseSocials = () => {
  const { id: courseId } = useParams()
  const { data: socials = [], isPending, isError, error, isFetching, refetch } = useCourseSocials(courseId)
  const { mutate: addSocial, isPending: isAdding } = useAddSocial(courseId)
  const { mutate: updateSocial, isPending: isUpdating } = useUpdateSocial(courseId)

  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState(EMPTY_FORM)
  const [addErrors, setAddErrors] = useState({})

  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [editErrors, setEditErrors] = useState({})

  const openAdd = () => {
    setAddForm(EMPTY_FORM)
    setAddErrors({})
    setAddOpen(true)
  }

  const openEdit = s => {
    setEditForm({ name: s.name || '', link: s.link || '' })
    setEditErrors({})
    setEditing(s)
  }

  const submitAdd = e => {
    e.preventDefault()
    const errs = validate(addForm)
    setAddErrors(errs)
    if (Object.keys(errs).length) return

    addSocial(
      { courseId, name: addForm.name.trim(), link: addForm.link.trim() },
      { onSuccess: () => setAddOpen(false) }
    )
  }

  const submitEdit = e => {
    e.preventDefault()
    const errs = validate(editForm)
    setEditErrors(errs)
    if (Object.keys(errs).length) return

    updateSocial(
      { id: editing.id, courseId, name: editForm.name.trim(), link: editForm.link.trim() },
      { onSuccess: () => setEditing(null) }
    )
  }

  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return socials
    return socials.filter(s => [s.name, s.link, s.course].some(v => (v || '').toLowerCase().includes(q)))
  }, [socials, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)

  return (
    <Card className='course-socials'>
      <div className='course-socials__toolbar'>
        <div className='course-socials__search'>
          <Label for='socials-search' className='mb-0 fw-bold'>
            جستجو
          </Label>
          <div className='position-relative'>
            <Input
              id='socials-search'
              value={search}
              placeholder='جستجوی گروه‌های اجتماعی...'
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            <Search size={14} className='course-socials__search-icon' />
          </div>
          <Button color='primary' onClick={openAdd}>
            افزودن گروه اجتماعی
          </Button>
        </div>

        <div className='course-socials__size'>
          <Label for='socials-size' className='mb-0 fw-bold'>
            نمایش
          </Label>
          <Input
            id='socials-size'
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
      <div className='course-socials__table-wrap'>
        <Table hover responsive={false} className='course-socials__table mb-0'>
          <thead>
            <tr>
              <th>نام گروه</th>
              <th>لینک گروه</th>
              <th>عنوان دوره</th>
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
                  گروه اجتماعی پیدا نشد
                </td>
              </tr>
            )}
            {!isPending &&
              !isError &&
              rows.map(s => (
                <tr key={s.id}>
                  <td className='fw-bold'>{s.name}</td>
                  <td>
                    {isHttpUrl(s.link || '') ? (
                      <a
                        href={s.link}
                        target='_blank'
                        rel='noreferrer noopener'
                        dir='ltr'
                        className='course-socials__link'
                      >
                        {s.link}
                      </a>
                    ) : (
                      <span dir='ltr'>{s.link}</span>
                    )}
                  </td>
                  <td className='fw-bold'>{s.course}</td>
                  <td>
                    <div className='course-socials__actions'>
                      <button
                        type='button'
                        id={`edit-social-${s.id}`}
                        aria-label='ویرایش گروه اجتماعی'
                        onClick={() => openEdit(s)}
                      >
                        <Edit size={16} />
                      </button>
                      <UncontrolledTooltip target={`edit-social-${s.id}`}>ویرایش</UncontrolledTooltip>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      <div className='course-socials__footer'>
        <small className='text-muted'>{fa(filtered.length)} گروه اجتماعی</small>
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
          <SocialFields form={addForm} errors={addErrors} onChange={setAddForm} idPrefix='add-social' />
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
            <SocialFields form={editForm} errors={editErrors} onChange={setEditForm} idPrefix='edit-social' />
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

export default CourseSocials

// ** React Imports
import { Fragment, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

// ** Third Party Components
import toast from 'react-hot-toast'
import { ArrowLeft, Check } from 'react-feather'
import { useMutation, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Row, Col, Button, Spinner } from 'reactstrap'

// ** API
import { assertOk, getErrorMessage } from '../../../../utility/api'
import { postAddCourse, postAddCourseTechnology } from '../../../../utility/api/post/AddCourse'

// Helpers
const toISO = date => (date ? new Date(date).toISOString() : null)

const buildCourseFormData = ({ basic, details, seo }) => {
  const body = new FormData()

  const add = (key, value) => {
    if (value === undefined || value === null || value === '') return
    body.append(key, value)
  }

  add('Title', basic.title)
  add('Describe', basic.description ? JSON.stringify(basic.description) : null)
  add('MiniDescribe', basic.shortDescription)
  add('Cost', basic.price)
  add('Capacity', basic.capacity)
  add('SessionNumber', basic.sessionCount)
  add('CurrentCoursePaymentNumber', basic.paymentNumber)
  add('StartTime', toISO(basic.startDate))
  add('EndTime', toISO(basic.endDate))

  add('CourseTypeId', details.courseType)
  add('CourseStatusId', details.courseStatus)
  add('CourseLvlId', details.courseLevel)
  add('ClassId', details.classId)
  add('TeacherId', details.teacherId)
  add('TremId', details.termId)
  add('ShortLink', details.shortLink)
  add('UniqeUrlString', details.slug)

  add('GoogleTitle', seo.googleTitle)
  add('GoogleSchema', seo.googleSchema)
  add('CoursePrerequisiteId', seo.prerequisite)
  if (seo.image) body.append('Image', seo.image)

  return body
}

const NOT_ENTERED = <span className='text-danger'>وارد نشده</span>

const isEmpty = value =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0) ||
  (typeof value === 'object' && Array.isArray(value.blocks) && value.blocks.length === 0)

const labelOf = (options, value) => options.find(option => option.value === value)?.label

const formatDate = date =>
  date ? new Date(date).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : null

const stripHtml = text => (text || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ')

const DescriptionPreview = ({ data }) => (
  <Fragment>
    {(data?.blocks || []).map((block, index) => {
      if (block.type === 'header') {
        const Tag = `h${block.data.level || 3}`
        return <Tag key={index}>{stripHtml(block.data.text)}</Tag>
      }
      if (block.type === 'list') {
        const ListTag = block.data.style === 'ordered' ? 'ol' : 'ul'
        return (
          <ListTag key={index}>
            {block.data.items.map((item, i) => (
              <li key={i}>{stripHtml(typeof item === 'string' ? item : item.content)}</li>
            ))}
          </ListTag>
        )
      }
      return <p key={index}>{stripHtml(block.data.text)}</p>
    })}
  </Fragment>
)

const Review = ({ stepper, formData = {}, options = {} }) => {
  const basic = formData.basic || {}
  const details = formData.details || {}
  const seo = formData.seo || {}
  const tech = formData.tech || {}
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const addCourse = useMutation({
    mutationFn: async body => {
      const { data } = await postAddCourse(body)
      return assertOk(data, 'ساخت دوره انجام نشد')
    },
    onSuccess: async result => {
      toast.success(result?.message || 'دوره با موفقیت ثبت شد')

      const technologyIds = tech.technologies || []
      const results = await Promise.allSettled(
        technologyIds.map(techId => postAddCourseTechnology({ courseId: result?.id, techId }))
      )
      const failedCount = results.filter(item => item.status === 'rejected').length

      if (failedCount > 0) {
        toast.error(`دوره ساخته شد ولی ${failedCount} تکنولوژی ثبت نشد. از صفحه‌ی ویرایش دوباره اضافه کنید`)
      }
      queryClient.invalidateQueries({ queryKey: ['coursesAdmin'] })
      navigate('/courses/list')
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const imageUrl = useMemo(() => (seo.image ? URL.createObjectURL(seo.image) : null), [seo.image])
  useEffect(() => () => imageUrl && URL.revokeObjectURL(imageUrl), [imageUrl])

  const sections = [
    {
      title: 'اطلاعات دوره',
      items: [
        { label: 'عنوان دوره', value: basic.title },
        { label: 'توضیح کوتاه', value: basic.shortDescription },
        { label: 'هزینه دوره', value: basic.price },
        { label: 'تعداد پرداخت فعلی', value: basic.paymentNumber },
        { label: 'ظرفیت دوره', value: basic.capacity },
        { label: 'تعداد جلسات', value: basic.sessionCount },
        { label: 'تاریخ شروع', value: basic.startDate, display: formatDate(basic.startDate) },
        { label: 'تاریخ پایان', value: basic.endDate, display: formatDate(basic.endDate) },
        {
          label: 'توضیحات دوره',
          value: basic.description,
          display: <DescriptionPreview data={basic.description} />,
          full: true
        }
      ]
    },
    {
      title: 'جزئیات دوره',
      items: [
        { label: 'نوع دوره', value: details.courseType, display: labelOf(options.types || [], details.courseType) },
        {
          label: 'وضعیت دوره',
          value: details.courseStatus,
          display: labelOf(options.statuses || [], details.courseStatus)
        },
        {
          label: 'سطح دوره',
          value: details.courseLevel,
          display: labelOf(options.levels || [], details.courseLevel)
        },
        { label: 'کلاس', value: details.classId, display: labelOf(options.classRooms || [], details.classId) },
        { label: 'استاد', value: details.teacherId, display: labelOf(options.teachers || [], details.teacherId) },
        { label: 'ترم', value: details.termId, display: labelOf(options.terms || [], details.termId) },
        { label: 'لینک کوتاه', value: details.shortLink },
        { label: 'آدرس یکتای دوره', value: details.slug }
      ]
    },
    {
      title: 'اطلاعات سئو',
      items: [
        { label: 'عنوان گوگل', value: seo.googleTitle },
        { label: 'اسکیمای گوگل', value: seo.googleSchema },
        { label: 'پیش‌نیاز', value: seo.prerequisite, required: false },
        {
          label: 'تصویر دوره',
          value: seo.image,
          display: imageUrl && (
            <img src={imageUrl} alt='تصویر دوره' style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 6 }} />
          ),
          full: true
        }
      ]
    },
    {
      title: 'تکنولوژی و دسته‌بندی',
      items: [
        {
          label: 'تکنولوژی‌ها',
          value: tech.technologies,
          display: (options.technologies || [])
            .filter(option => (tech.technologies || []).includes(option.value))
            .map(option => option.label)
            .join('، '),
          full: true
        }
      ]
    }
  ]

  const missing = sections
    .flatMap(section => section.items)
    .filter(item => item.required !== false && isEmpty(item.value))
    .map(item => item.label)

  const renderValue = item => (isEmpty(item.value) ? NOT_ENTERED : item.display ?? item.value)

  const onSubmit = () => {
    addCourse.mutate(buildCourseFormData({ basic, details, seo }))
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>بررسی و ثبت دوره</h4>
        <small className='text-muted'>اطلاعات واردشده را بررسی کنید و در صورت تأیید، دوره را ثبت کنید</small>
      </div>

      {missing.length > 0 ? (
        <div className='alert alert-warning mt-1'>
          <div className='alert-body'>
            <strong>{missing.length} فیلد اجباری پر نشده است:</strong> {missing.join('، ')}
          </div>
        </div>
      ) : (
        <div className='alert alert-success mt-1'>
          <div className='alert-body'>همه‌ی فیلدهای اجباری پر شده‌اند. می‌توانید دوره را ثبت کنید.</div>
        </div>
      )}

      {sections.map(section => (
        <Fragment key={section.title}>
          <h5 className='text-primary border-bottom pb-50 mb-1 mt-2'>{section.title}</h5>
          <Row>
            {section.items.map(item => (
              <Col key={item.label} md={item.full ? '12' : '6'} className='mb-1'>
                <small className='text-muted'>{item.label}: </small>
                {item.full ? (
                  <div className='mt-50'>{renderValue(item)}</div>
                ) : (
                  <span className='fw-bolder'>{renderValue(item)}</span>
                )}
              </Col>
            ))}
          </Row>
        </Fragment>
      ))}

      <div className='d-flex justify-content-between mt-2'>
        <Button type='button' color='primary' className='btn-prev' onClick={() => stepper.previous()}>
          <ArrowLeft size={14} className='align-middle me-sm-25 me-0'></ArrowLeft>
          <span className='align-middle d-sm-inline-block d-none'>قبلی</span>
        </Button>
        <Button
          type='button'
          color='success'
          className='btn-submit'
          disabled={missing.length > 0 || addCourse.isPending}
          onClick={onSubmit}
        >
          {addCourse.isPending ? (
            <Spinner size='sm' className='me-sm-25 me-0' />
          ) : (
            <Check size={14} className='align-middle me-sm-25 me-0'></Check>
          )}
          <span className='align-middle d-sm-inline-block d-none'>
            {addCourse.isPending ? 'در حال ثبت...' : 'ثبت دوره'}
          </span>
        </Button>
      </div>
    </Fragment>
  )
}

export default Review

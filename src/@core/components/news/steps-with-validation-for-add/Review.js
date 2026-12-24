// ** React Imports
import { Fragment, useEffect, useMemo, useState } from 'react'

// ** Third Party Components
import { ArrowLeft, Check } from 'react-feather'

// ** Reactstrap Imports
import toast from 'react-hot-toast'
import { Row, Col, Button, Spinner } from 'reactstrap'

// ** API
import { useNavigate } from 'react-router-dom'
import { createNews, updateNews } from '../../../../utility/addNews'
import { getErrorMessage } from '../../../../utility/api'

// ** Helpers
const NOT_ENTERED = <span className='text-danger'>وارد نشده</span>

const isEmpty = value =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0) ||
  (typeof value === 'object' && Array.isArray(value.blocks) && value.blocks.length === 0)

const labelOf = (options, value) => options.find(option => option.value === value)?.label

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

const Review = ({ stepper, formData = {}, options = {}, isEdit }) => {
  const basic = formData.basic || {}
  const details = formData.details || {}
  const seo = formData.seo || {}
  // const tech = formData.tech || {}
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const imageUrl = useMemo(
    () => (seo.image ? (typeof seo.image === 'string' ? seo.image : URL.createObjectURL(seo.image)) : null),
    [seo.image]
  )
  useEffect(
    () => () => imageUrl && typeof seo.image === 'string' ? seo.image : URL.revokeObjectURL(imageUrl),
    [imageUrl]
  )

  const sections = [
    {
      title: 'اطلاعات دوره',
      items: [
        { label: 'عنوان مقاله', value: basic.title },
        {
          label: 'دسته بندی',
          value: basic.newsCategoryId,
          display: labelOf(options.types || [], basic.newsCategoryId)
        },
        { label: 'توضیح کوتاه', value: basic.shortDescription },
        { label: 'کلمه کلیدی', value: basic.keyword },
        { label: 'نمایش در اسلایدر اصلی سایت', value: basic.isSlider ? 'بله' : 'خیر' },
        { label: isEdit && 'وضعیت مقاله', value: isEdit && basic.isActive ? 'فعال' : 'غیر فعال' }
      ]
    },
    {
      title: 'جزئیات دوره',
      items: [
        {
          label: 'توضیحات دوره',
          value: details.description,
          display: <DescriptionPreview data={details.description} />,
          full: true
        }
      ]
    },
    {
      title: 'اطلاعات سئو',
      items: [
        { label: 'عنوان گوگل', value: seo.googleTitle },
        { label: 'توضیح گوگل', value: seo.googleDescribe },
        {
          label: 'تصویر دوره',
          value: seo.image,
          display: imageUrl && (
            <img src={imageUrl} alt='تصویر دوره' style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 6 }} />
          ),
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

  // add
  const onSubmitAdd = async () => {
    setSubmitting(true)
    try {
      const result = await createNews({ basic, details, seo })
      toast.success(result?.message || 'مقاله با موفقیت ثبت شد')

      navigate('/news/newsList')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  // edit
  const onSubmitEdit = async () => {
    setSubmitting(true)
    try {
      const result = await updateNews({ basic, details, seo })
      toast.success(result?.message || 'مقاله با موفقیت بروز شد')

      navigate('/news/newsList')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>بررسی و ثبت مقاله</h4>
        <small className='text-muted'>اطلاعات واردشده را بررسی کنید و در صورت تأیید، مقاله را ثبت کنید</small>
      </div>

      {missing.length > 0 ? (
        <div className='alert alert-warning mt-1'>
          <div className='alert-body'>
            <strong>{missing.length} فیلد اجباری پر نشده است:</strong> {missing.join('، ')}
          </div>
        </div>
      ) : (
        <div className='alert alert-success mt-1'>
          <div className='alert-body'>همه‌ی فیلدهای اجباری پر شده‌اند. می‌توانید مقاله را ثبت کنید.</div>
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
          disabled={missing.length > 0 || submitting}
          onClick={isEdit ? onSubmitEdit : onSubmitAdd}
        >
          {submitting ? (
            <Spinner size='sm' className='me-sm-25 me-0' />
          ) : (
            <Check size={14} className='align-middle me-sm-25 me-0'></Check>
          )}
          <span className='align-middle d-sm-inline-block d-none'>{submitting ? 'در حال ثبت...' : 'ثبت مقاله'}</span>
        </Button>
      </div>
    </Fragment>
  )
}

export default Review

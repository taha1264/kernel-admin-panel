// ** React Imports
import { Fragment, useEffect } from 'react'

// ** Third Party Components
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { ArrowLeft, ArrowRight } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Reactstrap Imports
import { Form, Label, Row, Col, Button } from 'reactstrap'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'
import NewsEditor from './NewsEditor'

const toEditorData = raw => {
  if (!raw) return ''
  if (typeof raw === 'object') return Array.isArray(raw.blocks) ? raw : ''

  let value = raw
  try {
    value = JSON.parse(raw)
    if (typeof value === 'string') value = JSON.parse(value)
  } catch {}

  if (value && Array.isArray(value.blocks)) return value

  const paragraphs = String(raw)
    .split(/\r?\n+/)
    .filter(Boolean)
  return { blocks: paragraphs.map(text => ({ type: 'paragraph', data: { text } })) }
}

const AddNewsDescribe = ({ stepper, onSave, isEdit, newsData }) => {
  const defaultValues = {
    description: ''
  }

  const NewsDescSchema = yup.object().shape({
    description: yup
      .mixed()
      .nullable()
      .test('has-content', 'توضیحات مقاله الزامی است', value => !!value && value.blocks && value.blocks.length > 0)
  })

  // ** Hooks
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues,
    resolver: yupResolver(NewsDescSchema)
  })

  const onSubmit = data => {
    onSave('details', data)
    stepper.next()
  }

  useEffect(() => {
    if (newsData) {
      reset({
        ...newsData,
        description: toEditorData(newsData?.describe)
      })
    }
  }, [newsData, reset])

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>{isEdit ? 'بروز کردن' : 'افزودن'} محتوای مقاله</h4>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col sm='12' className='mb-2'>
            <Label className='form-label'>توضیحات مقاله</Label>
            <Controller
              name='description'
              control={control}
              render={({ field }) => <NewsEditor value={field.value} onChange={field.onChange} />}
            />
            {errors.description && <div className='text-danger small mt-50'>{errors.description.message}</div>}
          </Col>
        </Row>

        <div className='d-flex justify-content-between'>
          <Button type='button' color='primary' className='btn-prev' onClick={() => stepper.previous()}>
            <ArrowLeft size={14} className='align-middle me-sm-25 me-0'></ArrowLeft>
            <span className='align-middle d-sm-inline-block d-none'>قبلی</span>
          </Button>
          <Button type='submit' color='primary' className='btn-next'>
            <span className='align-middle d-sm-inline-block d-none'>بعدی</span>
            <ArrowRight size={14} className='align-middle ms-sm-25 ms-0'></ArrowRight>
          </Button>
        </div>
      </Form>
    </Fragment>
  )
}

export default AddNewsDescribe

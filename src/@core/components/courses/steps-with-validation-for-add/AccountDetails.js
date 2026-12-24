// ** React Imports
import { Fragment, useRef } from 'react'

// ** Third Party Components
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { useMutation } from '@tanstack/react-query'
import { useForm, Controller } from 'react-hook-form'
import { ArrowLeft, ArrowRight } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'

import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'

// ** Reactstrap Imports
import { Form, Label, Input, Row, Col, Button, FormFeedback, Spinner } from 'reactstrap'

// ** Components
import CourseEditor from './CourseEditor'

// ** Utils
import { getErrorMessage } from '../../../../utility/api'
import { postAnalyzeCourse } from '../../../../utility/api/post/AnalyzeCourse'
import { DESCRIPTION_SYSTEM, buildDescriptionPrompt, mapAiDescription } from '../../../../utility/mapAiDescription'

const defaultValues = {
  title: '',
  shortDescription: '',
  price: '',
  paymentNumber: '',
  capacity: '',
  sessionCount: '',
  description: null,
  startDate: null,
  endDate: null
}

const numberField = label => yup.number().typeError(`${label} باید عدد باشد`).required(`${label} الزامی است`).min(0)

const CourseSchema = yup.object().shape({
  title: yup.string().required('عنوان دوره الزامی است'),
  shortDescription: yup.string().required('توضیح کوتاه الزامی است'),
  price: numberField('هزینه دوره'),
  paymentNumber: numberField('تعداد پرداخت'),
  capacity: numberField('ظرفیت'),
  sessionCount: numberField('تعداد جلسات'),
  description: yup
    .mixed()
    .nullable()
    .test('has-content', 'توضیحات دوره الزامی است', value => !!value && value.blocks && value.blocks.length > 0),
  startDate: yup.date().nullable().typeError('تاریخ شروع را انتخاب کنید').required('تاریخ شروع الزامی است'),
  endDate: yup
    .date()
    .nullable()
    .typeError('تاریخ پایان را انتخاب کنید')
    .required('تاریخ پایان الزامی است')
    .test('after-start', 'تاریخ پایان باید بعد از تاریخ شروع باشد', function (value) {
      const { startDate } = this.parent
      return !value || !startDate || value > startDate
    })
})

const AccountDetails = ({ stepper, onSave }) => {
  // Hooks
  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(CourseSchema)
  })

  const editorRef = useRef(null)

  const generateDescription = useMutation({
    mutationFn: async values => {
      const { data } = await postAnalyzeCourse(buildDescriptionPrompt(values), DESCRIPTION_SYSTEM)
      const text = data?.choices?.[0]?.message?.content
      if (!text) throw new Error('جوابی از هوش مصنوعی دریافت نشد')

      return mapAiDescription(text)
    },
    onSuccess: async description => {
      await editorRef.current.setData(description)
      toast.success('توضیحات ساخته شد')
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const handleGenerate = () => {
    const values = getValues()
    if (!values.title) return toast.error('اول عنوان دوره را وارد کنید')

    generateDescription.mutate(values)
  }

  const onSubmit = data => {
    onSave('basic', data)
    stepper.next()
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>افزودن اطلاعات دوره</h4>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='title'>
              عنوان دوره
            </Label>
            <Controller
              name='title'
              control={control}
              render={({ field }) => (
                <Input id='title' placeholder='عنوان دوره را وارد کنید' invalid={!!errors.title} {...field} />
              )}
            />
            {errors.title && <FormFeedback>{errors.title.message}</FormFeedback>}
          </Col>

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='shortDescription'>
              توضیح کوتاه
            </Label>
            <Controller
              name='shortDescription'
              control={control}
              render={({ field }) => (
                <Input
                  id='shortDescription'
                  placeholder='توضیح کوتاه را وارد کنید'
                  invalid={!!errors.shortDescription}
                  {...field}
                />
              )}
            />
            {errors.shortDescription && <FormFeedback>{errors.shortDescription.message}</FormFeedback>}
          </Col>
        </Row>

        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='price'>
              هزینه دوره
            </Label>
            <Controller
              name='price'
              control={control}
              render={({ field }) => (
                <Input
                  id='price'
                  type='number'
                  placeholder='هزینه دوره را وارد کنید'
                  invalid={!!errors.price}
                  {...field}
                />
              )}
            />
            {errors.price && <FormFeedback>{errors.price.message}</FormFeedback>}
          </Col>

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='paymentNumber'>
              تعداد پرداخت فعلی
            </Label>
            <Controller
              name='paymentNumber'
              control={control}
              render={({ field }) => (
                <Input
                  id='paymentNumber'
                  type='number'
                  placeholder='تعداد پرداخت فعلی را وارد کنید'
                  invalid={!!errors.paymentNumber}
                  {...field}
                />
              )}
            />
            {errors.paymentNumber && <FormFeedback>{errors.paymentNumber.message}</FormFeedback>}
          </Col>
        </Row>

        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='capacity'>
              ظرفیت دوره
            </Label>
            <Controller
              name='capacity'
              control={control}
              render={({ field }) => (
                <Input
                  id='capacity'
                  type='number'
                  placeholder='ظرفیت دوره را وارد کنید'
                  invalid={!!errors.capacity}
                  {...field}
                />
              )}
            />
            {errors.capacity && <FormFeedback>{errors.capacity.message}</FormFeedback>}
          </Col>

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='sessionCount'>
              تعداد جلسات
            </Label>
            <Controller
              name='sessionCount'
              control={control}
              render={({ field }) => (
                <Input
                  id='sessionCount'
                  type='number'
                  placeholder='تعداد جلسات را وارد کنید'
                  invalid={!!errors.sessionCount}
                  {...field}
                />
              )}
            />
            {errors.sessionCount && <FormFeedback>{errors.sessionCount.message}</FormFeedback>}
          </Col>
        </Row>

        <Row>
          <Col sm='12' className='mb-2'>
            <div className='d-flex justify-content-between align-items-center mb-50'>
              <Label className='form-label mb-0'>توضیحات دوره</Label>
              <Button
                type='button'
                size='sm'
                color='primary'
                disabled={generateDescription.isPending}
                onClick={handleGenerate}
              >
                {generateDescription.isPending ? <Spinner size='sm' /> : 'ساخت به کمک AI'}
              </Button>
            </div>
            <Controller
              name='description'
              control={control}
              render={({ field }) => <CourseEditor ref={editorRef} value={field.value} onChange={field.onChange} />}
            />
            {errors.description && <div className='text-danger small mt-50'>{errors.description.message}</div>}
          </Col>
        </Row>

        <Row>
          <Col md='6' className='mb-2'>
            <Label className='form-label' for='startDate'>
              تاریخ شروع دوره
            </Label>
            <Controller
              name='startDate'
              control={control}
              render={({ field }) => (
                <DatePicker
                  id='startDate'
                  calendar={persian}
                  locale={persian_fa}
                  value={field.value}
                  onChange={date => field.onChange(date ? date.toDate() : null)}
                  inputClass={`form-control ${errors.startDate ? 'is-invalid' : ''}`}
                  containerStyle={{ width: '100%' }}
                  placeholder='تاریخ را انتخاب کنید'
                />
              )}
            />
            {errors.startDate && <div className='text-danger small mt-50'>{errors.startDate.message}</div>}
          </Col>

          <Col md='6' className='mb-2'>
            <Label className='form-label' for='endDate'>
              تاریخ پایان دوره
            </Label>
            <Controller
              name='endDate'
              control={control}
              render={({ field }) => (
                <DatePicker
                  id='endDate'
                  calendar={persian}
                  locale={persian_fa}
                  value={field.value}
                  onChange={date => field.onChange(date ? date.toDate() : null)}
                  inputClass={`form-control ${errors.endDate ? 'is-invalid' : ''}`}
                  containerStyle={{ width: '100%' }}
                  placeholder='تاریخ را انتخاب کنید'
                />
              )}
            />
            {errors.endDate && <div className='text-danger small mt-50'>{errors.endDate.message}</div>}
          </Col>
        </Row>

        <div className='d-flex justify-content-between'>
          <Button color='secondary' className='btn-prev' outline disabled>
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

export default AccountDetails
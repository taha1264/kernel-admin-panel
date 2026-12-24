// ** React Imports
import { useEffect, useMemo } from 'react'

// ** Third Party Components
import * as yup from 'yup'
import Select from 'react-select'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'

// ** Reactstrap Imports
import { Form, Label, Input, Row, Col, Button, FormFeedback, Spinner } from 'reactstrap'

// ** Components & Utils
import CourseEditor from './steps-with-validation-for-add/CourseEditor'
import { selectThemeColors } from '@utils'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'

const numberField = label => yup.number().typeError(`${label} باید عدد باشد`).required(`${label} الزامی است`).min(0)

const CourseEditSchema = yup.object().shape({
  title: yup.string().required('عنوان دوره الزامی است'),
  shortDescription: yup.string().required('توضیح کوتاه الزامی است'),
  price: numberField('هزینه دوره'),
  capacity: numberField('ظرفیت'),
  teacherId: yup.mixed().required('استاد را انتخاب کنید'),
  courseLevel: yup.mixed().required('سطح دوره را انتخاب کنید'),
  googleTitle: yup.string().required('عنوان گوگل الزامی است'),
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

const parseDescription = raw => {
  if (!raw) return null
  if (typeof raw === 'object') return raw
  try {
    const parsed = JSON.parse(raw)
    return typeof parsed === 'string' ? JSON.parse(parsed) : parsed
  } catch {
    return null
  }
}

const getDefaultValues = course => ({
  title: course.title ?? '',
  shortDescription: course.shortDescription ?? '',
  price: course.price ?? '',
  capacity: course.capacity ?? '',
  teacherId: course.teacherId,
  courseLevel: course.levelId,
  googleTitle: course.googleTitle ?? '',
  description: parseDescription(course.description),
  startDate: course.startTime ? new Date(course.startTime) : null,
  endDate: course.endTime ? new Date(course.endTime) : null,
  image: null
})

const SelectField = ({ name, label, options, control, errors, loading }) => (
  <Col md='6' className='mb-1'>
    <Label className='form-label' for={name}>
      {label}
    </Label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Select
          inputId={name}
          theme={selectThemeColors}
          isClearable={false}
          isLoading={loading}
          className='react-select'
          classNamePrefix='select'
          options={options}
          placeholder={loading ? 'در حال بارگذاری...' : 'انتخاب کنید...'}
          noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
          value={options.find(option => option.value === field.value) || null}
          onChange={option => field.onChange(option.value)}
        />
      )}
    />
    {errors[name] && <div className='text-danger small mt-50'>{errors[name].message}</div>}
  </Col>
)

const InputField = ({ name, label, type = 'text', control, errors }) => (
  <Col md='6' className='mb-1'>
    <Label className='form-label' for={name}>
      {label}
    </Label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => <Input id={name} type={type} invalid={!!errors[name]} {...field} />}
    />
    {errors[name] && <FormFeedback>{errors[name].message}</FormFeedback>}
  </Col>
)

const DateField = ({ name, label, control, errors }) => (
  <Col md='6' className='mb-2'>
    <Label className='form-label' for={name}>
      {label}
    </Label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <DatePicker
          id={name}
          calendar={persian}
          locale={persian_fa}
          value={field.value}
          onChange={date => field.onChange(date ? date.toDate() : null)}
          inputClass={`form-control ${errors[name] ? 'is-invalid' : ''}`}
          containerStyle={{ width: '100%' }}
          placeholder='تاریخ را انتخاب کنید'
        />
      )}
    />
    {errors[name] && <div className='text-danger small mt-50'>{errors[name].message}</div>}
  </Col>
)

const CourseEditForm = ({ course, options = {}, loading = false, submitting = false, onSubmit, onCancel }) => {
  // Hooks
  const {
    control,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: getDefaultValues(course),
    resolver: yupResolver(CourseEditSchema)
  })

  const newImage = watch('image')
  const newImageUrl = useMemo(() => (newImage ? URL.createObjectURL(newImage) : null), [newImage])
  useEffect(() => () => newImageUrl && URL.revokeObjectURL(newImageUrl), [newImageUrl])

  const previewUrl = newImageUrl || course.image

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <Row>
        <InputField name='title' label='عنوان دوره' control={control} errors={errors} />
        <InputField name='shortDescription' label='توضیح کوتاه' control={control} errors={errors} />
      </Row>

      <Row>
        <InputField name='price' label='هزینه دوره' type='number' control={control} errors={errors} />
        <InputField name='capacity' label='ظرفیت دوره' type='number' control={control} errors={errors} />
      </Row>

      <Row>
        <SelectField
          name='teacherId'
          label='استاد'
          options={options.teachers || []}
          loading={loading}
          control={control}
          errors={errors}
        />
        <SelectField
          name='courseLevel'
          label='سطح دوره'
          options={options.levels || []}
          loading={loading}
          control={control}
          errors={errors}
        />
      </Row>

      <Row>
        <DateField name='startDate' label='تاریخ شروع دوره' control={control} errors={errors} />
        <DateField name='endDate' label='تاریخ پایان دوره' control={control} errors={errors} />
      </Row>

      <Row>
        <InputField name='googleTitle' label='عنوان گوگل دوره' control={control} errors={errors} />

        <Col md='6' className='mb-1'>
          <Label className='form-label' for='image'>
            تصویر دوره (اختیاری)
          </Label>
          <Controller
            name='image'
            control={control}
            render={({ field }) => (
              <Input
                id='image'
                type='file'
                accept='image/*'
                onChange={e => field.onChange(e.target.files[0] ?? null)}
              />
            )}
          />
        </Col>
      </Row>

      {previewUrl && (
        <Row>
          <Col sm='12' className='mb-2'>
            <img src={previewUrl} alt='تصویر دوره' style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 6 }} />
          </Col>
        </Row>
      )}

      <Row>
        <Col sm='12' className='mb-2'>
          <Label className='form-label'>توضیحات دوره</Label>
          <Controller
            name='description'
            control={control}
            render={({ field }) => <CourseEditor value={field.value} onChange={field.onChange} />}
          />
          {errors.description && <div className='text-danger small mt-50'>{errors.description.message}</div>}
        </Col>
      </Row>

      <div className='d-flex justify-content-between'>
        <Button type='button' color='secondary' outline onClick={onCancel} disabled={submitting}>
          انصراف
        </Button>
        <Button type='submit' color='primary' disabled={submitting}>
          {submitting ? <Spinner size='sm' /> : 'ثبت تغییرات'}
        </Button>
      </div>
    </Form>
  )
}

export default CourseEditForm

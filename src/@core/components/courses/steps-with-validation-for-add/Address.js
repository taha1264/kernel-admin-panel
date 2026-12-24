// ** React Imports
import { Fragment } from 'react'

// ** Third Party Components
import * as yup from 'yup'
import Select from 'react-select'
import { useForm, Controller } from 'react-hook-form'
import { ArrowLeft, ArrowRight } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Utils
import { selectThemeColors } from '@utils'

// ** Reactstrap Imports
import { Form, Label, Input, Row, Col, Button, FormFeedback } from 'reactstrap'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'

const defaultValues = {
  courseType: null,
  courseStatus: null,
  courseLevel: null,
  classId: null,
  teacherId: null,
  termId: null,
  shortLink: '',
  slug: ''
}

const CourseDetailsSchema = yup.object().shape({
  courseType: yup.mixed().required('نوع دوره را انتخاب کنید'),
  courseStatus: yup.mixed().required('وضعیت دوره را انتخاب کنید'),
  courseLevel: yup.mixed().required('سطح دوره را انتخاب کنید'),
  classId: yup.mixed().required('کلاس را انتخاب کنید'),
  teacherId: yup.mixed().required('استاد را انتخاب کنید'),
  termId: yup.mixed().required('ترم را انتخاب کنید'),
  shortLink: yup.string().required('لینک کوتاه الزامی است'),
  slug: yup
    .string()
    .required('آدرس یکتای دوره الزامی است')
    .matches(/^[a-z0-9-]+$/, 'فقط حروف کوچک انگلیسی، اعداد و - مجاز است')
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

const Address = ({ stepper, onSave, options = {}, loading = false }) => {
  // Hooks
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(CourseDetailsSchema)
  })

  const onSubmit = data => {
    onSave('details', data)
    stepper.next()
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>افزودن جزئیات دوره</h4>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <SelectField
            name='courseType'
            label='نوع دوره'
            options={options.types || []}
            loading={loading}
            control={control}
            errors={errors}
          />
          <SelectField
            name='courseStatus'
            label='وضعیت دوره'
            options={options.statuses || []}
            loading={loading}
            control={control}
            errors={errors}
          />
        </Row>

        <Row>
          <SelectField
            name='courseLevel'
            label='سطح دوره'
            options={options.levels || []}
            loading={loading}
            control={control}
            errors={errors}
          />
          <SelectField
            name='classId'
            label='کلاس'
            options={options.classRooms || []}
            loading={loading}
            control={control}
            errors={errors}
          />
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
            name='termId'
            label='ترم'
            options={options.terms || []}
            loading={loading}
            control={control}
            errors={errors}
          />
        </Row>

        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='shortLink'>
              لینک کوتاه دوره
            </Label>
            <Controller
              name='shortLink'
              control={control}
              render={({ field }) => (
                <Input id='shortLink' placeholder='لینک کوتاه را وارد کنید' invalid={!!errors.shortLink} {...field} />
              )}
            />
            {errors.shortLink && <FormFeedback>{errors.shortLink.message}</FormFeedback>}
          </Col>

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='slug'>
              آدرس یکتای دوره (slug)
            </Label>
            <Controller
              name='slug'
              control={control}
              render={({ field }) => (
                <Input id='slug' placeholder='react-for-beginners' invalid={!!errors.slug} {...field} />
              )}
            />
            {errors.slug && <FormFeedback>{errors.slug.message}</FormFeedback>}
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

export default Address

// ** React Imports
import { Fragment, useEffect } from 'react'

// ** Third Party Components
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { ArrowLeft, ArrowRight } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'
import Select from 'react-select'

import { selectThemeColors } from '@utils'

// ** Reactstrap Imports
import { Form, Label, Input, Row, Col, Button, FormFeedback } from 'reactstrap'

// style
import '@styles/react/libs/react-select/_react-select.scss'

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

const AddNewsDetails = ({ stepper, onSave, options = {}, loading = false, isEdit, newsData }) => {
  // ** Hooks

  const defaultValues = {
    newsId: undefined,
    newsId: undefined,
    currentImageAddress: undefined,
    title: '',
    shortDescription: '',
    newsCategoryId: null,
    keyword: '',
    isSlider: false,
    isActive: false
  }

  const NewsSchema = yup.object().shape({
    title: yup.string().required('عنوان دوره الزامی است'),
    shortDescription: yup.string().required('توضیح کوتاه الزامی است'),
    keyword: yup.string().required('وارد کردن کلمه کلیدی الزامی است'),
    newsCategoryId: yup.mixed().required('دسته بندی مقاله را انتخاب کنید'),
    isSlider: yup.boolean()
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(NewsSchema)
  })

  const onSubmit = data => {
    onSave('basic', data)
    stepper.next()
    console.log(data)
  }

  useEffect(() => {
    if (newsData) {
      reset({
        ...newsData,
        newsId: newsData?.id ?? undefined,
        currentImageAddress: newsData?.currentImageAddress ?? undefined,
        currentImageAddressTumb: newsData?.currentImageAddressTumb ?? undefined,
        title: newsData?.title ?? '',
        shortDescription: newsData?.miniDescribe ?? '',
        newsCategoryId: newsData?.newsCatregoryId ?? null,
        keyword: newsData?.keyword ?? '',
        isSlider: newsData?.isSlider ?? false,
        isActive: newsData?.active ?? false
      })
    }
  }, [newsData, reset])

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>اطلاعات پایه</h4>
        <h1 className='font-small-3'>
          {' '}
          عنوان , دسته بندی , اطلاعات مربوط به موتور های جستوجو را {isEdit ? 'بروز' : 'وارد'} کنید
        </h1>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='title'>
              عنوان مقاله
            </Label>
            <Controller
              name='title'
              control={control}
              render={({ field }) => (
                <Input id='title' placeholder='به عنوان مثال: معرفی ری اکت' invalid={!!errors.title} {...field} />
              )}
            />
            {errors.title && <FormFeedback>{errors.title.message}</FormFeedback>}
          </Col>

          <SelectField
            name='newsCategoryId'
            label='دسته بندی'
            options={options || []}
            loading={loading}
            control={control}
            errors={errors}
          />
        </Row>

        <Row>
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

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='keyword'>
              کلمه کلیدی
            </Label>
            <Controller
              name='keyword'
              control={control}
              render={({ field }) => (
                <Input
                  id='keyword'
                  placeholder='با کاما جدا کنید (برای مثال: ری اکت , برنامه نویسی)'
                  invalid={!!errors.keyword}
                  {...field}
                />
              )}
            />
            {errors.keyword && <FormFeedback>{errors.keyword.message}</FormFeedback>}
          </Col>
        </Row>

        <Row>
          <Col sm='12' className='mb-2'>
            <div className='form-check form-switch'>
              <Controller
                name='isSlider'
                control={control}
                render={({ field }) => (
                  <Fragment>
                    <Input
                      type='checkbox'
                      id='isSlider'
                      invalid={!!errors.isSlider}
                      {...field}
                      checked={!!field.value}
                      onChange={field.onChange}
                    />
                    <Label for='isSlider' className='form-check-label'>
                      نمایش در اسلایدر اصلی سایت
                    </Label>
                  </Fragment>
                )}
              />
            </div>
          </Col>

          {isEdit && (
            <Col sm='12' className='mb-2'>
              <div className='form-check form-switch'>
                <Controller
                  name='isActive'
                  control={control}
                  render={({ field }) => (
                    <Fragment>
                      <Input
                        type='checkbox'
                        id='isActive'
                        invalid={!!errors.isActive}
                        {...field}
                        checked={!!field.value}
                        onChange={field.onChange}
                      />
                      <Label for='isActive' className='form-check-label'>
                        وضعیت دوره
                      </Label>
                    </Fragment>
                  )}
                />
              </div>
            </Col>
          )}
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

export default AddNewsDetails

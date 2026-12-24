// ** React Imports
import { Fragment } from 'react'

// ** Third Party Components
import toast from 'react-hot-toast'
import * as yup from 'yup'
import { useDropzone } from 'react-dropzone'
import { useForm, Controller } from 'react-hook-form'
import { ArrowLeft, ArrowRight, UploadCloud, X } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Reactstrap Imports
import { Form, Label, Input, Row, Col, Button, FormFeedback } from 'reactstrap'

const defaultValues = {
  googleTitle: '',
  googleSchema: '',
  prerequisite: '',
  image: null
}

const SeoSchema = yup.object().shape({
  googleTitle: yup.string().required('عنوان گوگل الزامی است'),
  googleSchema: yup.string().required('اسکیمای گوگل الزامی است'),
  prerequisite: yup.string(),
  image: yup.mixed().nullable().required('تصویر دوره الزامی است')
})

const ImageUploader = ({ value, onChange, invalid }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    multiple: false,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) toast.error('فقط فایل تصویر (jpg, png, ...) قابل قبول است')
      if (acceptedFiles.length > 0) onChange(acceptedFiles[0])
    }
  })

  return (
    <div>
      <div
        {...getRootProps()}
        className='text-center p-3'
        style={{
          border: `2px dashed ${invalid ? '#ea5455' : '#7367f0'}`,
          borderRadius: 8,
          cursor: 'pointer',
          background: isDragActive ? 'rgba(115, 103, 240, 0.08)' : 'transparent'
        }}
      >
        <input {...getInputProps()} />

        {value ? (
          <div>
            <img
              src={URL.createObjectURL(value)}
              alt='پیش‌نمایش تصویر دوره'
              style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 6 }}
            />
            <p className='mt-1 mb-0 text-muted'>{value.name}</p>
          </div>
        ) : (
          <div className='py-3'>
            <UploadCloud size={48} className='text-primary mb-1' />
            <h5>فایل را اینجا بکشید یا برای آپلود کلیک کنید</h5>
            <p className='text-muted mb-0'>تصویر را اینجا رها کنید یا برای انتخاب کلیک کنید</p>
          </div>
        )}
      </div>

      {value && (
        <Button type='button' color='flat-danger' size='sm' className='mt-50' onClick={() => onChange(null)}>
          <X size={14} className='me-25' />
          حذف تصویر
        </Button>
      )}
    </div>
  )
}

const PersonalInfo = ({ stepper, onSave }) => {
  // Hooks
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(SeoSchema)
  })

  const onSubmit = data => {
    onSave('seo', data)
    stepper.next()
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>اطلاعات سئوی دوره</h4>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='googleTitle'>
              عنوان گوگل دوره
            </Label>
            <Controller
              name='googleTitle'
              control={control}
              render={({ field }) => (
                <Input
                  id='googleTitle'
                  placeholder='عنوان گوگل را وارد کنید'
                  invalid={!!errors.googleTitle}
                  {...field}
                />
              )}
            />
            {errors.googleTitle && <FormFeedback>{errors.googleTitle.message}</FormFeedback>}
          </Col>

          <Col md='6' className='mb-1'>
            <Label className='form-label' for='googleSchema'>
              اسکیمای گوگل
            </Label>
            <Controller
              name='googleSchema'
              control={control}
              render={({ field }) => (
                <Input
                  id='googleSchema'
                  placeholder='اسکیمای گوگل را وارد کنید'
                  invalid={!!errors.googleSchema}
                  {...field}
                />
              )}
            />
            {errors.googleSchema && <FormFeedback>{errors.googleSchema.message}</FormFeedback>}
          </Col>
        </Row>

        <Row>
          <Col md='6' className='mb-1'>
            <Label className='form-label' for='prerequisite'>
              پیش‌نیاز دوره
            </Label>
            <Controller
              name='prerequisite'
              control={control}
              render={({ field }) => (
                <Input id='prerequisite' placeholder='شناسه‌ی دوره‌ی پیش‌نیاز را وارد کنید' {...field} />
              )}
            />
          </Col>
        </Row>

        <Row>
          <Col sm='12' className='mb-2'>
            <Label className='form-label'>تصویر دوره</Label>
            <Controller
              name='image'
              control={control}
              render={({ field }) => (
                <ImageUploader value={field.value} onChange={field.onChange} invalid={!!errors.image} />
              )}
            />
            {errors.image && <div className='text-danger small mt-50'>{errors.image.message}</div>}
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

export default PersonalInfo

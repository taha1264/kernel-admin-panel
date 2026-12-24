// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner, Row, Col } from 'reactstrap'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, X } from 'react-feather'

const defaultValues = {
  id: undefined,
  picture: null,
  categoryName: '',
  googleTitle: '',
  googleDescribe: '',
  iconAddress: '',
  iconName: ''
}

const CatSchema = yup.object().shape({
  categoryName: yup.string().trim().required('عنوان دسته بندی الزامی است'),
  googleDescribe: yup.string().trim()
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
              src={typeof value === 'string' ? value : URL.createObjectURL(value)}
              alt='پیش‌ نمایش تصویر دسته بندی'
              style={{ maxHeight: 180, maxWidth: '100%', borderRadius: 6 }}
            />
            <p className='mt-1 mb-0 text-muted'>{value.name}</p>
          </div>
        ) : (
          <div className='py-3'>
            <UploadCloud size={35} className='text-primary mb-1' />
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

const NewsCategoryModal = ({ isOpen, toggle, onSubmit, loading, editInfo }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues, resolver: yupResolver(CatSchema) })

  useEffect(() => {
    if (!isOpen) reset(defaultValues)
  }, [isOpen, reset])

  useEffect(() => {
    if (editInfo) {
      reset({
        ...defaultValues,
        ...editInfo,
        id: editInfo?.id,
        categoryName: editInfo?.categoryName ?? '',
        googleTitle: editInfo?.googleTitle ?? '',
        googleDescribe: editInfo?.GoogleDescribe ?? ''
      })
    }
  }, [editInfo, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>{editInfo?.id ? 'ویرایش دسته بندی' : 'اضافه کردن دسته بندی'}</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <Row>
            <Col sm='12' className='mb-2'>
              <Label className='form-label'>تصویر دسته بندی</Label>
              <Controller
                name='picture'
                control={control}
                render={({ field }) => (
                  <ImageUploader value={field.value} onChange={field.onChange} invalid={!!errors.picture} />
                )}
              />
              {errors.picture && <div className='text-danger small mt-50'>{errors.picture.message}</div>}
            </Col>
          </Row>

          <Row>
            <Col lg='6' className='mb-1'>
              <Label className='form-label' for='category-categoryName'>
                عنوان دسته بندی
              </Label>
              <Controller
                name='categoryName'
                control={control}
                render={({ field }) => (
                  <Input
                    id='category-categoryName'
                    placeholder='عنوان دسته بندی'
                    invalid={!!errors.categoryName}
                    {...field}
                  />
                )}
              />
              {errors.categoryName && <FormFeedback>{errors.categoryName.message}</FormFeedback>}
            </Col>

            <Col lg='6' className='mb-1'>
              <Label className='form-label' for='category-googleTitle'>
                عنوان سئو
              </Label>
              <Controller
                name='googleTitle'
                control={control}
                render={({ field }) => (
                  <Input id='category-googleTitle' placeholder='عنوان سئو' invalid={!!errors.googleTitle} {...field} />
                )}
              />
              {errors.googleTitle && <FormFeedback>{errors.googleTitle.message}</FormFeedback>}
            </Col>
          </Row>

          <Row>
            <Col lg='6'>
              <Label className='form-label' for='category-iconAddress'>
                آدرس آیکون
              </Label>
              <Controller
                name='iconAddress'
                control={control}
                render={({ field }) => (
                  <Input id='category-iconAddress' placeholder='آدرس آیکون' invalid={!!errors.iconAddress} {...field} />
                )}
              />
              {errors.iconAddress && <FormFeedback>{errors.iconAddress.message}</FormFeedback>}
            </Col>

            <Col lg='6' className='mb-1'>
              <Label className='form-label' for='category-iconName'>
                نام آیکون
              </Label>
              <Controller
                name='iconName'
                control={control}
                render={({ field }) => (
                  <Input id='category-iconName' placeholder='نام آیکون' invalid={!!errors.iconName} {...field} />
                )}
              />
              {errors.iconName && <FormFeedback>{errors.iconName.message}</FormFeedback>}
            </Col>
          </Row>

          <div className='mb-2'>
            <Label className='form-label' for='category-googleDescribe'>
              توضیحات سئو
            </Label>
            <Controller
              name='googleDescribe'
              control={control}
              render={({ field }) => (
                <Input
                  id='category-googleDescribe'
                  type='textarea'
                  rows='4'
                  placeholder='توضیحات سئو'
                  invalid={!!errors.googleDescribe}
                  {...field}
                />
              )}
            />
            {errors.googleDescribe && <FormFeedback>{errors.googleDescribe.message}</FormFeedback>}
          </div>

          <div className='d-flex justify-content-between'>
            <Button type='submit' color='primary' disabled={loading}>
              {loading && <Spinner size='sm' className='me-50' />}
              ثبت
            </Button>
            <Button type='button' color='secondary' outline onClick={toggle} disabled={loading}>
              انصراف
            </Button>
          </div>
        </Form>
      </ModalBody>
    </Modal>
  )
}

export default NewsCategoryModal
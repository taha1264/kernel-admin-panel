// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { name: '', parentId: '', describe: '', iconAddress: '' }

const TechnologySchema = yup.object().shape({
  name: yup.string().trim().required('نام تکنولوژی الزامی است'),
  parentId: yup.string().trim().matches(/^\d*$/, 'آیدی والد باید عدد باشد'),
  describe: yup.string().trim().required('توضیحات الزامی است'),
  iconAddress: yup.string().trim()
})

const TechnologyFormModal = ({ isOpen, toggle, technology, onSubmit, loading }) => {
  const isEdit = !!technology

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(TechnologySchema)
  })

  useEffect(() => {
    if (!isOpen) return reset(defaultValues)

    reset(
      technology
        ? {
            name: technology.techName || '',
            parentId: technology.parentId ? String(technology.parentId) : '',
            describe: technology.describe || '',
            iconAddress: technology.iconAddress || ''
          }
        : defaultValues
    )
  }, [isOpen, technology, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered dir='rtl'>
      <ModalHeader toggle={toggle}>{isEdit ? 'ویرایش تکنولوژی' : 'افزودن تکنولوژی جدید'}</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='technology-name'>
              نام تکنولوژی
            </Label>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Input id='technology-name' placeholder='مثلاً React' invalid={!!errors.name} {...field} />
              )}
            />
            {errors.name && <FormFeedback>{errors.name.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='technology-parent'>
              والد (Parent ID)
            </Label>
            <Controller
              name='parentId'
              control={control}
              render={({ field }) => (
                <Input
                  id='technology-parent'
                  placeholder='آیدی والد را وارد کنید'
                  invalid={!!errors.parentId}
                  {...field}
                />
              )}
            />
            {errors.parentId && <FormFeedback>{errors.parentId.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='technology-describe'>
              توضیحات
            </Label>
            <Controller
              name='describe'
              control={control}
              render={({ field }) => (
                <Input
                  id='technology-describe'
                  type='textarea'
                  rows='4'
                  placeholder='توضیحات تکنولوژی را وارد کنید'
                  invalid={!!errors.describe}
                  {...field}
                />
              )}
            />
            {errors.describe && <FormFeedback>{errors.describe.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='technology-icon'>
              لینک آیکون
            </Label>
            <Controller
              name='iconAddress'
              control={control}
              render={({ field }) => (
                <Input
                  id='technology-icon'
                  dir='ltr'
                  placeholder='https://example.com/icon.png'
                  invalid={!!errors.iconAddress}
                  {...field}
                />
              )}
            />
            {errors.iconAddress && <FormFeedback>{errors.iconAddress.message}</FormFeedback>}
          </div>

          <div className='d-flex justify-content-between mt-2'>
            <Button type='submit' color='primary' disabled={loading}>
              {loading && <Spinner size='sm' className='me-50' />}
              {isEdit ? 'ذخیره تغییرات' : 'ثبت'}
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

export default TechnologyFormModal
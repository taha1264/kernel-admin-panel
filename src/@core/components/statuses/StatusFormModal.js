// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { name: '', number: '', describe: '' }

const StatusSchema = yup.object().shape({
  name: yup.string().trim().required('نام وضعیت الزامی است'),
  number: yup
    .number()
    .typeError('شماره وضعیت را به صورت عدد وارد کنید')
    .integer('شماره وضعیت باید عدد صحیح باشد')
    .required('شماره وضعیت الزامی است'),
  describe: yup.string().trim().required('توضیحات الزامی است')
})

const StatusFormModal = ({ isOpen, toggle, status, onSubmit, loading }) => {
  const isEdit = !!status

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(StatusSchema)
  })

  useEffect(() => {
    if (!isOpen) return reset(defaultValues)

    reset(
      status
        ? {
            name: status.statusName || '',
            number: status.statusNumber ?? '',
            describe: status.describe || ''
          }
        : defaultValues
    )
  }, [isOpen, status, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered dir='rtl'>
      <ModalHeader toggle={toggle}>{isEdit ? 'ویرایش وضعیت' : 'افزودن وضعیت جدید'}</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='status-name'>
              نام وضعیت
            </Label>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Input id='status-name' placeholder='مثلاً فعال' invalid={!!errors.name} {...field} />
              )}
            />
            {errors.name && <FormFeedback>{errors.name.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='status-number'>
              شماره وضعیت
            </Label>
            <Controller
              name='number'
              control={control}
              render={({ field }) => (
                <Input id='status-number' type='number' placeholder='مثلاً 1' invalid={!!errors.number} {...field} />
              )}
            />
            {errors.number && <FormFeedback>{errors.number.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='status-describe'>
              توضیحات
            </Label>
            <Controller
              name='describe'
              control={control}
              render={({ field }) => (
                <Input
                  id='status-describe'
                  type='textarea'
                  rows='4'
                  placeholder='توضیحات وضعیت را وارد کنید'
                  invalid={!!errors.describe}
                  {...field}
                />
              )}
            />
            {errors.describe && <FormFeedback>{errors.describe.message}</FormFeedback>}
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

export default StatusFormModal
// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { name: '' }

const CourseLevelSchema = yup.object().shape({
  name: yup.string().trim().required('نام سطح دوره الزامی است')
})

const CourseLevelFormModal = ({ isOpen, toggle, onSubmit, loading }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(CourseLevelSchema)
  })

  useEffect(() => {
    if (!isOpen) reset(defaultValues)
  }, [isOpen, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered dir='rtl'>
      <ModalHeader toggle={toggle}>افزودن سطح دوره</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='course-level-name'>
              نام سطح دوره
            </Label>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Input
                  id='course-level-name'
                  placeholder='مثلاً مقدماتی، پیشرفته، ...'
                  invalid={!!errors.name}
                  {...field}
                />
              )}
            />
            {errors.name && <FormFeedback>{errors.name.message}</FormFeedback>}
          </div>

          <div className='d-flex justify-content-between mt-2'>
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

export default CourseLevelFormModal
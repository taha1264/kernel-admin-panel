// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { title: '', describe: '' }

const ReplySchema = yup.object().shape({
  title: yup.string().trim().required('عنوان پاسخ الزامی است'),
  describe: yup.string().trim().required('متن پاسخ الزامی است')
})

const CommentReplyModal = ({ isOpen, toggle, onSubmit, loading }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues, resolver: yupResolver(ReplySchema) })

  useEffect(() => {
    if (!isOpen) reset(defaultValues)
  }, [isOpen, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>پاسخ به دیدگاه</ModalHeader>
      <ModalBody dir='rtl'>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='reply-title'>
              عنوان پاسخ
            </Label>
            <Controller
              name='title'
              control={control}
              render={({ field }) => (
                <Input id='reply-title' placeholder='عنوان پاسخ' invalid={!!errors.title} {...field} />
              )}
            />
            {errors.title && <FormFeedback>{errors.title.message}</FormFeedback>}
          </div>

          <div className='mb-2'>
            <Label className='form-label' for='reply-describe'>
              متن پاسخ
            </Label>
            <Controller
              name='describe'
              control={control}
              render={({ field }) => (
                <Input
                  id='reply-describe'
                  type='textarea'
                  rows='4'
                  placeholder='متن پاسخ'
                  invalid={!!errors.describe}
                  {...field}
                />
              )}
            />
            {errors.describe && <FormFeedback>{errors.describe.message}</FormFeedback>}
          </div>

          <div className='d-flex justify-content-between'>
            <Button type='submit' color='primary' disabled={loading}>
              {loading && <Spinner size='sm' className='me-50' />}
              ارسال پاسخ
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

export default CommentReplyModal

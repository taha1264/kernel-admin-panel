// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Card, CardBody, CardTitle, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { sessionId: '', hwTitle: '', hwDescribe: '' }

const HomeWorkSchema = yup.object().shape({
  sessionId: yup.string().trim().required('شناسه جلسه الزامی است'),
  hwTitle: yup.string().trim().required('شرح تکلیف الزامی است'),
  hwDescribe: yup.string().trim().required('توضیح تکلیف الزامی است')
})

const HomeWorkForm = ({ onSubmit, loading }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(HomeWorkSchema)
  })

  const handleClear = () => reset(defaultValues)

  return (
    <Card>
      <CardBody>
        <CardTitle tag='h4'>اضافه کردن تکلیف</CardTitle>
        <Form onSubmit={handleSubmit(values => onSubmit(values, handleClear))}>
          <div className='mb-1'>
            <Label className='form-label' for='homework-session-id'>
              شناسه جلسه
            </Label>
            <Controller
              name='sessionId'
              control={control}
              render={({ field }) => (
                <Input id='homework-session-id' placeholder='شناسه جلسه' invalid={!!errors.sessionId} {...field} />
              )}
            />
            {errors.sessionId && <FormFeedback>{errors.sessionId.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='homework-title'>
              شرح تکلیف
            </Label>
            <Controller
              name='hwTitle'
              control={control}
              render={({ field }) => (
                <Input id='homework-title' placeholder='شرح تکلیف را وارد کنید' invalid={!!errors.hwTitle} {...field} />
              )}
            />
            {errors.hwTitle && <FormFeedback>{errors.hwTitle.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='homework-describe'>
              توضیح تکلیف
            </Label>
            <Controller
              name='hwDescribe'
              control={control}
              render={({ field }) => (
                <Input
                  id='homework-describe'
                  type='textarea'
                  rows='3'
                  placeholder='توضیح تکلیف را وارد کنید'
                  invalid={!!errors.hwDescribe}
                  {...field}
                />
              )}
            />
            {errors.hwDescribe && <FormFeedback>{errors.hwDescribe.message}</FormFeedback>}
          </div>

          <div className='d-flex justify-content-between mt-2'>
            <Button type='submit' color='primary' disabled={loading}>
              {loading && <Spinner size='sm' className='me-50' />}
              ارسال
            </Button>
            <Button type='button' color='secondary' outline onClick={handleClear} disabled={loading}>
              پاک کردن
            </Button>
          </div>
        </Form>
      </CardBody>
    </Card>
  )
}

export default HomeWorkForm
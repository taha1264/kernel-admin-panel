// ** React Imports
import { useState } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Card, CardBody, CardTitle, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'

const defaultValues = { sessionId: '', files: null }

const SessionFileSchema = yup.object().shape({
  sessionId: yup.string().trim().required('شناسه جلسه الزامی است'),
  files: yup
    .mixed()
    .test('required', 'انتخاب فایل الزامی است', value => !!value && value.length > 0)
})

const SessionFileForm = ({ onSubmit, loading }) => {
  const [fileInputKey, setFileInputKey] = useState(0)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(SessionFileSchema)
  })

  const handleClear = () => {
    reset(defaultValues)
    setFileInputKey(key => key + 1)
  }

  return (
    <Card>
      <CardBody>
        <CardTitle tag='h4'>اضافه کردن فایل ها</CardTitle>
        <Form onSubmit={handleSubmit(values => onSubmit(values, handleClear))}>
          <div className='mb-1'>
            <Label className='form-label' for='file-session-id'>
              شناسه جلسه
            </Label>
            <Controller
              name='sessionId'
              control={control}
              render={({ field }) => (
                <Input id='file-session-id' placeholder='شناسه جلسه' invalid={!!errors.sessionId} {...field} />
              )}
            />
            {errors.sessionId && <FormFeedback>{errors.sessionId.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='session-files'>
              ارسال فایل
            </Label>
            <Controller
              name='files'
              control={control}
              render={({ field }) => (
                <Input
                  key={fileInputKey}
                  id='session-files'
                  type='file'
                  multiple
                  invalid={!!errors.files}
                  onChange={e => field.onChange(e.target.files)}
                />
              )}
            />
            {errors.files && <FormFeedback>{errors.files.message}</FormFeedback>}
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

export default SessionFileForm
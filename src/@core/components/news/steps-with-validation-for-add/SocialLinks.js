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
import { Form, Label, Row, Col, Button } from 'reactstrap'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'

const defaultValues = {
  technologies: []
}

const TechnologySchema = yup.object().shape({
  technologies: yup.array().min(1, 'حداقل یک تکنولوژی انتخاب کنید')
})

const SocialLinks = ({ stepper, onSave, options = {}, loading = false }) => {
  const technologyOptions = options.technologies || []

  // ** Hooks
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(TechnologySchema)
  })

  const onSubmit = data => {
    onSave('tech', data)
    stepper.next()
  }

  return (
    <Fragment>
      <div className='content-header'>
        <h4 className='mb-0'>تکنولوژی و دسته‌بندی</h4>
      </div>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col sm='12' className='mb-2'>
            <Label className='form-label' for='technologies'>
              تکنولوژی‌های دوره
            </Label>
            <Controller
              name='technologies'
              control={control}
              render={({ field }) => (
                <Select
                  isMulti
                  inputId='technologies'
                  theme={selectThemeColors}
                  isClearable={false}
                  isLoading={loading}
                  className='react-select'
                  classNamePrefix='select'
                  options={technologyOptions}
                  placeholder={loading ? 'در حال بارگذاری...' : 'تکنولوژی‌های دوره را انتخاب کنید...'}
                  noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
                  value={technologyOptions.filter(option => field.value.includes(option.value))}
                  onChange={selected => field.onChange((selected || []).map(option => option.value))}
                />
              )}
            />
            {errors.technologies && <div className='text-danger small mt-50'>{errors.technologies.message}</div>}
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

export default SocialLinks

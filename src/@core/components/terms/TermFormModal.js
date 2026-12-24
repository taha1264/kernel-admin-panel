// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'
import Select from 'react-select'
import { selectThemeColors } from '@utils'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'
import { useQuery } from '@tanstack/react-query'
import { getDepartments } from '../../../utility/api/gat-data/GetTerms'

const defaultValues = { name: '', department: null, startDate: null, endDate: null }

const TermSchema = yup.object().shape({
  name: yup.string().trim().required('نام ترم الزامی است'),
  department: yup
    .object()
    .nullable()
    .when('$isEdit', { is: false, then: yup.object().nullable().required('انتخاب بخش الزامی است') }),
  startDate: yup.date().nullable().typeError('تاریخ شروع را انتخاب کنید').required('تاریخ شروع الزامی است'),
  endDate: yup
    .date()
    .nullable()
    .typeError('تاریخ پایان را انتخاب کنید')
    .required('تاریخ پایان الزامی است')
    .test('after-start', 'تاریخ پایان باید بعد از تاریخ شروع باشد', function (value) {
      const { startDate } = this.parent
      return !value || !startDate || value > startDate
    })
})

const DateField = ({ id, label, name, control, error }) => (
  <div className='mb-1'>
    <Label className='form-label' for={id}>
      {label}
    </Label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <DatePicker
          id={id}
          calendar={persian}
          locale={persian_fa}
          value={field.value}
          onChange={date => field.onChange(date ? date.toDate() : null)}
          inputClass={`form-control ${error ? 'is-invalid' : ''}`}
          containerStyle={{ width: '100%' }}
          placeholder='تاریخ را انتخاب کنید'
        />
      )}
    />
    {error && <div className='text-danger small mt-50'>{error.message}</div>}
  </div>
)

const TermFormModal = ({ isOpen, toggle, term, onSubmit, loading }) => {
  const isEdit = !!term

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    context: { isEdit },
    resolver: yupResolver(TermSchema)
  })
  const departmentsList = useQuery({
    queryKey: ['departments'],
    queryFn: ({ signal }) => getDepartments({ signal }),
    enabled: isOpen && !isEdit,
    staleTime: 5 * 60 * 1000
  })
  const rawDepartments = departmentsList?.data?.data
  const departments = (
    Array.isArray(rawDepartments) ? rawDepartments : rawDepartments?.data ?? rawDepartments?.departments ?? []
  ).map(d => ({
    value: d.id,
    label: d.depName ?? d.departmentName ?? d.name ?? `بخش ${d.id}`
  }))

  useEffect(() => {
    if (!isOpen) return reset(defaultValues)

    reset(
      term
        ? {
            name: term.termName || '',
            department: null,
            startDate: term.startDate ? new Date(term.startDate) : null,
            endDate: term.endDate ? new Date(term.endDate) : null
          }
        : defaultValues
    )
  }, [isOpen, term, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered dir='rtl'>
      <ModalHeader toggle={toggle}>{isEdit ? 'ویرایش ترم' : 'ترم جدید'}</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='term-name'>
              نام ترم
            </Label>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Input id='term-name' placeholder='مثلاً ترم پاییز 1405' invalid={!!errors.name} {...field} />
              )}
            />
            {errors.name && <FormFeedback>{errors.name.message}</FormFeedback>}
          </div>

          {!isEdit && (
            <div className='mb-1'>
              <Label className='form-label' for='term-department'>
                بخش
              </Label>
              <Controller
                name='department'
                control={control}
                render={({ field }) => (
                  <Select
                    inputId='term-department'
                    theme={selectThemeColors}
                    className={`react-select ${errors.department ? 'is-invalid' : ''}`}
                    classNamePrefix='select'
                    placeholder='انتخاب بخش'
                    isLoading={departmentsList?.isLoading}
                    noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
                    options={departments}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.department && <div className='text-danger small mt-50'>{errors.department.message}</div>}
            </div>
          )}

          <DateField id='term-start' label='تاریخ شروع' name='startDate' control={control} error={errors.startDate} />
          <DateField id='term-end' label='تاریخ پایان' name='endDate' control={control} error={errors.endDate} />

          <div className='d-flex justify-content-between mt-2'>
            <Button type='submit' color='primary' disabled={loading}>
              {loading && <Spinner size='sm' className='me-50' />}
              {isEdit ? 'ذخیره تغییرات' : 'ساخت ترم'}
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

export default TermFormModal

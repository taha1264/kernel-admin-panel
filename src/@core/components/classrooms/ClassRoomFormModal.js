// ** React Imports
import { useEffect } from 'react'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Select from 'react-select'
import { selectThemeColors } from '@utils'
import { Modal, ModalHeader, ModalBody, Form, Label, Input, Button, FormFeedback, Spinner } from 'reactstrap'
import { useQuery } from '@tanstack/react-query'
import { getBuildings } from '../../../utility/api/gat-data/GetClassRooms'

const defaultValues = { name: '', capacity: 1, building: null }

const ClassRoomSchema = yup.object().shape({
  name: yup.string().trim().required('نام کلاس الزامی است'),
  capacity: yup
    .number()
    .typeError('ظرفیت را به صورت عدد وارد کنید')
    .integer('ظرفیت باید عدد صحیح باشد')
    .min(1, 'ظرفیت حداقل ۱ نفر است')
    .required('ظرفیت الزامی است'),
  building: yup.object().nullable().required('انتخاب ساختمان الزامی است')
})

const ClassRoomFormModal = ({ isOpen, toggle, classRoom, onSubmit, loading }) => {
  const isEdit = !!classRoom

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(ClassRoomSchema)
  })

  const buildingsList = useQuery({
    queryKey: ['buildings'],
    queryFn: ({ signal }) => getBuildings({ signal }),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000
  })
  const rawBuildings = buildingsList?.data?.data
  const buildings = (Array.isArray(rawBuildings) ? rawBuildings : rawBuildings?.data ?? []).map(b => ({
    value: b.id,
    label: b.buildingName
  }))

  useEffect(() => {
    if (!isOpen) return reset(defaultValues)

    reset(
      classRoom
        ? {
            name: classRoom.classRoomName || '',
            capacity: classRoom.capacity ?? 1,
            building: { value: classRoom.buildingId, label: classRoom.building?.buildingName }
          }
        : defaultValues
    )
  }, [isOpen, classRoom, reset])

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered dir='rtl'>
      <ModalHeader toggle={toggle}>{isEdit ? 'ویرایش کلاس' : 'افزودن کلاس جدید'}</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <div className='mb-1'>
            <Label className='form-label' for='classroom-name'>
              نام کلاس
            </Label>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Input id='classroom-name' placeholder='مثلاً کلاس دوره های پایلوت' invalid={!!errors.name} {...field} />
              )}
            />
            {errors.name && <FormFeedback>{errors.name.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='classroom-capacity'>
              ظرفیت
            </Label>
            <Controller
              name='capacity'
              control={control}
              render={({ field }) => (
                <Input id='classroom-capacity' type='number' min='1' invalid={!!errors.capacity} {...field} />
              )}
            />
            {errors.capacity && <FormFeedback>{errors.capacity.message}</FormFeedback>}
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='classroom-building'>
              ساختمان
            </Label>
            <Controller
              name='building'
              control={control}
              render={({ field }) => (
                <Select
                  inputId='classroom-building'
                  theme={selectThemeColors}
                  className={`react-select ${errors.building ? 'is-invalid' : ''}`}
                  classNamePrefix='select'
                  placeholder='انتخاب ساختمان'
                  isLoading={buildingsList?.isLoading}
                  noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
                  options={buildings}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.building && <div className='text-danger small mt-50'>{errors.building.message}</div>}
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

export default ClassRoomFormModal
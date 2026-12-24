// ** React Imports
import { useEffect, useState } from 'react'
import Select, { components } from 'react-select'

// ** Third Party
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import {
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Label,
  Input,
  Button,
  FormFeedback,
  Spinner,
  ListGroup,
  ListGroupItem
} from 'reactstrap'
import { ActiveDeActiveBuildings } from '../../../pages/Buildings'
import { LocationPicker } from './LocationPicker'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { putUpdateDepartment } from '../../../utility/api/put/PutDepartmentData'
import toast from 'react-hot-toast'
import { postCreateDepartment } from '../../../utility/api/post-data/PostDepartment'
import { getBuildings } from '../../../utility/api/gat-data/GetDepartment'

const DepartmentModal = props => {
  const { isOpen, toggle, loading, modalType, setModalType, departmentDetailsData, departmentId, setDepartment } = props

  const defaultValues = { depName: '' }

  const buildingSchema = yup.object().shape({
    depName: yup.string().trim().required('عنوان بخش الزامی است')
  })

  const queryClient = useQueryClient()

  const createDepartment = useMutation({
    mutationFn: postCreateDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['department'] }),
        toast.success('بخش جدید با موفقیت ساخته شد'),
        toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const editDepartment = useMutation({
    mutationFn: putUpdateDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['department'] }), toast.success('بخش با موفقیت بروز شد'), toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const [buildingLabel, setBuildingLabel] = useState(null)

  const handleOnSubmit = values => {
    if (modalType == 'create') {
      if (buildingLabel.value) {
        createDepartment.mutate({
          ...values,
          buildingId: buildingLabel.value
        })
      } else {
        toast.error('ابتدا یک ساختمان را وارد کنید')
      }
    } else if (modalType == 'edit') {
      if (buildingLabel.value) {
        editDepartment.mutate({
          ...values,
          id: departmentId,
          buildingId: buildingLabel.value
        })
      } else {
        toast.error('ابتدا یک ساختمان را وارد کنید')
      }
    }
  }

  const { data: buildings = [], isPending } = useQuery({
    queryKey: ['buildings'],
    queryFn: ({ signal }) => getBuildings({ signal }),
    retry: false
  })

  // ** Select Options
  const options = {
    courses: buildings?.length
      ? buildings?.map(building => {
          return {
            value: building?.id,
            label: building?.title
          }
        })
      : []
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues, resolver: yupResolver(buildingSchema) })

  useEffect(() => {
    if (!isOpen) {
      reset(defaultValues)
      setDepartment(null)
      setModalType('')
      setBuildingLabel(null)
    }
  }, [isOpen, reset])

  const departmentDetails = departmentDetailsData?.find(building => building.id == departmentId)

  useEffect(() => {
    if (departmentDetails) {
      reset({
        depName: departmentDetails.title ?? ''
      })
      setBuildingLabel({
        value: departmentDetails.buildingId,
        label: departmentDetails.buildingName
      })
    }
  }, [departmentDetails, reset])

  const coordinates = [
    departmentDetails?.latitude ?? 36.597785770608105,
    departmentDetails?.longitude ?? 53.06447982788087
  ]

  // ** Custom select components
  const OptionComponent = ({ data, ...props }) => {
    return (
      <components.Option {...props}>
        <span className={`bullet bullet-${data.color} bullet-sm me-50`}></span>
        {data.label}
      </components.Option>
    )
  }

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>
        {modalType == 'edit' ? 'ویرایش' : modalType == 'create' ? 'افزودن' : 'جزئیات'}
      </ModalHeader>
      <ModalBody>
        {modalType === 'edit' || modalType === 'create' ? (
          <Form onSubmit={handleSubmit(handleOnSubmit)}>
            <div className='mb-1'>
              <Label className='form-label' for='dep-name'>
                نام بخش
              </Label>
              <Controller
                name='depName'
                control={control}
                render={({ field }) => (
                  <Input id='dep-name' placeholder='نام بخش را وارد کنید' invalid={!!errors.depName} {...field} />
                )}
              />
              {errors.depName && <FormFeedback>{errors.depName.message}</FormFeedback>}
            </div>

            <div className='mb-1'>
              <Label className='form-label' for='buildingList'>
                لیست ساختمان ها
              </Label>
              <Select
                id='buildingList'
                value={buildingLabel}
                options={options?.courses}
                onChange={data => {
                  setBuildingLabel(data)
                }}
                isLoading={isPending}
                className='react-select'
                classNamePrefix='select'
                isClearable={false}
                menuPortalTarget={document.body}
                menuPosition='fixed'
                styles={{
                  menuPortal: base => ({ ...base, zIndex: 9999 })
                }}
                components={{
                  Option: OptionComponent
                }}
                placeholder='انتخاب ساختمان'
              />
            </div>

            <div className='d-flex justify-content-between'>
              <Button
                type='submit'
                color='primary'
                disabled={loading || createDepartment.isPending || editDepartment.isPending}
              >
                {(loading || createDepartment.isPending || editDepartment.isPending) && (
                  <Spinner size='sm' className='me-50' />
                )}
                {modalType == 'create' ? 'افزودن' : 'ویرایش'} بخش
              </Button>
              <Button type='button' color='secondary' outline onClick={toggle} disabled={loading}>
                انصراف
              </Button>
            </div>
          </Form>
        ) : (
          <ListGroup key={departmentDetails?.id}>
            <ListGroupItem>{`نام بخش : ${departmentDetails?.title}`}</ListGroupItem>
            <ListGroupItem>{`نام ساختمان : ${departmentDetails?.buildingName}`}</ListGroupItem>
            <ListGroupItem>{`طبقه : ${departmentDetails?.floor}`}</ListGroupItem>
            <ListGroupItem>
              وضعیت ساختمان : {departmentDetails && ActiveDeActiveBuildings(departmentDetails)}
            </ListGroupItem>

            <div style={{ width: '100%' }} dir='ltr'>
              {departmentDetails?.latitude ? (
                <LocationPicker isAbsolute={true} coordinates={coordinates} />
              ) : (
                <Label className='form-label'>موقعیت مکانی یافت یافت نشد</Label>
              )}
            </div>
          </ListGroup>
        )}
      </ModalBody>
    </Modal>
  )
}

export default DepartmentModal

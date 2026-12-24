// ** React Imports
import { useEffect, useState } from 'react'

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
  ListGroupItem,
  Row
} from 'reactstrap'
import { ActiveDeActiveBuildings } from '../../../pages/Buildings'
import { LocationPicker } from './LocationPicker'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { putActiveDeActiveBuilding, putUpdateBuilding } from '../../../utility/api/put/PutDepartmentData'
import toast from 'react-hot-toast'
import { postCreateBuilding } from '../../../utility/api/post-data/PostDepartment'

const BuildingModal = props => {
  const { isOpen, toggle, loading, modalType, setModalType, buildingDetailsData, buildingId, setBuildingId } = props

  const [location, setLocation] = useState(null)

  const defaultValues = { buildingName: '', floor: '' }

  const buildingSchema = yup.object().shape({
    buildingName: yup.string().trim().required('عنوان ساختمان الزامی است'),
    floor: yup
      .number()
      .transform((value, originalValue) => (originalValue === '' ? undefined : value))
      .typeError('باید عدد باشه')
      .required('وارد کردن طبقه ساختمان الزامی است')
      .min(0, 'نمیشه منفی باشه')
      .max(150, 'عدد وارد شده زیاده')
  })

  const queryClient = useQueryClient()

  const createBuilding = useMutation({
    mutationFn: postCreateBuilding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] }),
        toast.success('ساختمان جدید با موفقیت ساخته شد'),
        toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const editBuilding = useMutation({
    mutationFn: putUpdateBuilding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] }), toast.success('ساختمان با موفقیت بروز شد'), toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const handleOnSubmit = values => {
    if (modalType == 'create') {
      if (location?.lat != null && location?.lng != null) {
        createBuilding.mutate({
          ...values,
          latitude: String(location?.lat),
          longitude: String(location?.lng)
        })
      } else {
        toast.error('ابتدا موقعیت مکانی ساختمان را وارد کنید')
      }
    } else if (modalType == 'edit') {
      if (location?.lat != null && location?.lng != null) {
        editBuilding.mutate({
          ...values,
          id: buildingId,
          latitude: String(location?.lat),
          longitude: String(location?.lng),
          active: checkBuildStatus
        })
      } else {
        toast.error('ابتدا موقعیت مکانی ساختمان را وارد کنید')
      }
    }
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
      setBuildingId(null)
      setModalType('')
      setLocation(null)
    }
  }, [isOpen, reset])

  const buildingDetails = buildingDetailsData?.find(building => building.id == buildingId)

  const [checkBuildStatus, setCheckBuildStatus] = useState(false)

  useEffect(() => {
    if (buildingDetails) {
      reset({
        buildingName: buildingDetails.title ?? '',
        floor: buildingDetails.floor ?? ''
      })
      setCheckBuildStatus(buildingDetails.active)
      setLocation({ lat: buildingDetails.latitude, lng: buildingDetails.longitude })
    }
  }, [buildingDetails, reset])

  const coordinates = [buildingDetails?.latitude ?? 36.597785770608105, buildingDetails?.longitude ?? 53.06447982788087]

  const formingForBuilding = useMutation({
    mutationFn: putActiveDeActiveBuilding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] })
      toast.success('وضعیت ساختمان آپدیت شد')
    },
    onError: error => {
      toast.error(error)
    }
  })

  const handleEventsBuilding = () => {
    const body = {
      active: !buildingDetails?.active,
      id: buildingDetails?.id
    }
    if (buildingDetails?.id) {
      formingForBuilding.mutate(body)
    } else {
      toast.error('آیدی ساختمان یافت نشد')
    }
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
              <Label className='form-label' for='building-name'>
                نام ساختمان
              </Label>
              <Controller
                name='buildingName'
                control={control}
                render={({ field }) => (
                  <Input id='building-name' placeholder='نام ساختمان' invalid={!!errors.buildingName} {...field} />
                )}
              />
              {errors.buildingName && <FormFeedback>{errors.buildingName.message}</FormFeedback>}
            </div>

            <div className='mb-1'>
              <Label className='form-label' for='building-floor'>
                طبقه چندم؟
              </Label>
              <Controller
                name='floor'
                control={control}
                render={({ field }) => (
                  <Input
                    type='number'
                    id='building-floor'
                    placeholder='طبقه چندم؟'
                    invalid={!!errors.floor}
                    {...field}
                  />
                )}
              />
              {errors.floor && <FormFeedback>{errors.floor.message}</FormFeedback>}
            </div>

            {/* switch */}
            {modalType == 'edit' && (
              <div className='form-switch my-1'>
                <Input
                  disabled={editBuilding.isPending}
                  id='buildingStatus'
                  type='switch'
                  className='me-1'
                  checked={checkBuildStatus}
                  name='customSwitch'
                  onChange={e => setCheckBuildStatus(e.target.checked)}
                />
                <Label className='form-label' for='buildingStatus'>
                  تغییر وضعیت ساختمان
                  {formingForBuilding.isPending && <Spinner color='primary' size='sm' className='ms-1' />}
                </Label>
              </div>
            )}

            <div style={{ width: '100%' }} dir='ltr'>
              {coordinates && modalType == 'edit' ? (
                <LocationPicker
                  setLocation={setLocation}
                  coordinates={coordinates}
                  buildingDetailsData={buildingDetailsData}
                  markerPos={coordinates}
                />
              ) : (
                <LocationPicker
                  setLocation={setLocation}
                  coordinates={coordinates}
                  buildingDetailsData={buildingDetailsData}
                />
              )}
            </div>

            <div className='d-flex justify-content-between'>
              <Button
                type='submit'
                color='primary'
                disabled={loading || createBuilding.isPending || editBuilding.isPending}
              >
                {(loading || createBuilding.isPending || editBuilding.isPending) && (
                  <Spinner size='sm' className='me-50' />
                )}
                {modalType == 'create' ? 'افزودن' : 'ویرایش'} ساختمان
              </Button>
              <Button type='button' color='secondary' outline onClick={toggle} disabled={loading}>
                انصراف
              </Button>
            </div>
          </Form>
        ) : (
          <ListGroup key={buildingDetails?.id}>
            <ListGroupItem>{`نام ساختمان : ${buildingDetails?.title}`}</ListGroupItem>
            {/* <ListGroupItem>{`آیدی ساختمان : ${buildingDetailsData.id}`}</ListGroupItem> */}
            <ListGroupItem>{`طبقه : ${buildingDetails?.floor}`}</ListGroupItem>
            <ListGroupItem>وضعیت : {buildingDetails && ActiveDeActiveBuildings(buildingDetails)}</ListGroupItem>

            {/* switch */}
            <div className='form-switch my-1'>
              <Input
                disabled={formingForBuilding.isPending}
                id='buildingStatus'
                type='switch'
                className='me-1'
                checked={buildingDetails?.active}
                name='customSwitch'
                onChange={handleEventsBuilding}
              />
              <Label className='form-label' for='buildingStatus'>
                تغییر وضعیت ساختمان
                {formingForBuilding.isPending && <Spinner color='primary' size='sm' className='ms-1' />}
              </Label>
            </div>

            <div style={{ width: '100%' }} dir='ltr'>
              {buildingDetails?.latitude ? (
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

export default BuildingModal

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
  Row,
  Col,
  Card,
  CardHeader,
  Collapse,
  CardBody
} from 'reactstrap'
import { ActiveDeActiveEvents, eventStatus } from '../../../pages/Events'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
// import { putActiveDeActiveEvents, putUpdateEvents } from '../../../utility/api/put/PutDepartmentData'
import toast from 'react-hot-toast'
import { LocationPicker } from '../Department/LocationPicker'
import { postCreateEvents } from '../../../utility/api/post-data/PostEvents'
import Flatpickr from 'react-flatpickr'
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr-jalali-support/dist/l10n/fa'
import Select, { components } from 'react-select'
import { getAllUsers } from '../../../utility/api/gat-data/GetProfile'
import { ChevronDown, UploadCloud, Users, Video, X } from 'react-feather'
import { useDropzone } from 'react-dropzone'
import { putAcceptRegistration, putEditEvents } from '../../../utility/api/put/PutEvents'
import { getRegistrations } from '../../../utility/api/gat-data/GetEvents'
import { generateEventMeetLink } from '../../../utility/meetLink'
import { postAddNotification } from '../../../utility/api/post/AddNotification'

const EventsModal = props => {
  const { isOpen, toggle, loading, modalType, setModalType, eventsDetailsData, eventId, setEventId } = props

  const [location, setLocation] = useState(null)
  const [startPicker, setStartPicker] = useState(new Date())
  const [typeLabel, setTypeLabel] = useState(null)
  const [teacherLabel, setTeacherLabel] = useState(null)
  const [userListIsOpen, setUserListIsOpen] = useState(null)

  const CLOUD_NAME = 'yboup4am'
  const UPLOAD_PRESENT = 'events_images'

  const defaultValues = {
    title: '',
    description: '',
    image: null,
    capacity: null,
    cost: null,
    meetingLink: '',
    address: ''
  }

  const EventsSchema = yup.object().shape({
    title: yup.string().trim().required('عنوان رویداد الزامی است'),
    description: yup.string().trim().required('توضیحات رویداد الزامی است'),
    address:
      typeLabel?.value?.typeName !== 'حضوری' ? yup.string() : yup.string().trim().required('آدرس رویداد الزامی است'),
    capacity: yup
      .number()
      .transform((value, originalValue) => (originalValue === '' ? undefined : value))
      .typeError('باید عدد باشه')
      .required('وارد کردن ظرفیت رویداد الزامی است')
      .min(0, 'نمیشه منفی باشه')
      .max(350, 'عدد وارد شده زیاده'),
    cost: yup
      .number()
      .transform((value, originalValue) => (originalValue === '' ? undefined : value))
      .typeError('باید عدد باشه')
      .required('وارد کردن هزینه ورود به رویداد الزامی است')
      .min(0, 'نمیشه منفی باشه'),
    meetingLink:
      typeLabel?.value?.typeName === 'حضوری'
        ? yup.string()
        : yup.string().trim().required('لینک جلسه رویداد الزامی است').url('لطفا لینک رو درست وارد کنید')
  })

  const queryClient = useQueryClient()

  const createEvents = useMutation({
    mutationFn: postCreateEvents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Events'] }), toast.success('رویداد جدید با موفقیت ساخته شد'), toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const editEvents = useMutation({
    mutationFn: putEditEvents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Events'] }), toast.success('رویداد با موفقیت بروز شد'), toggle()
    },
    onError: error => {
      toast.error(error)
    }
  })

  const handleOnSubmit = values => {
    if (modalType == 'create') {
      if (location?.lat != null && location?.lng != null) {
        createEvents.mutate({
          ...values,
          latLocation: String(location?.lat),
          lngLocation: String(location?.lng),
          typeId: typeLabel.value.typeId,
          typeName: typeLabel.value.typeName,
          instructorId: teacherLabel.value.userId,
          instructorName: teacherLabel.value.teacherName,
          isPublished: checkEventStatus,
          beginDate: startPicker?.toISOString()
        })
      } else {
        toast.error('ابتدا موقعیت مکانی رویداد را وارد کنید')
      }
    } else if (modalType == 'edit') {
      if ((location?.lat != null && location?.lng != null) || !typeId || !instructorId) {
        editEvents.mutate({
          ...values,
          id: eventId,
          latLocation: String(location?.lat),
          lngLocation: String(location?.lng),
          typeId: typeLabel.value.typeId,
          typeName: typeLabel.value.typeName,
          instructorId: teacherLabel.value.userId,
          instructorName: teacherLabel.value.teacherName,
          isPublished: checkEventStatus,
          beginDate: startPicker?.toISOString()
        })
      } else {
        toast.error('ابتدا موقعیت مکانی رویداد را وارد کنید')
      }
    }
  }

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({ defaultValues, resolver: yupResolver(EventsSchema) })

  useEffect(() => {
    if (!isOpen) {
      reset(defaultValues)
      setEventId(null)
      setModalType('')
      setLocation(null)
      setStartPicker(new Date())
      setTypeLabel(null)
      setTeacherLabel(null)
      setUserListIsOpen(null)
    }
  }, [isOpen, reset])

  useEffect(() => {
    const typeName = typeLabel?.value?.typeName
    if (!typeName) return
    if (typeName === 'حضوری') {
      setValue('meetingLink', '')
    } else if (!getValues('meetingLink')) {
      setValue('meetingLink', generateEventMeetLink())
    }
  }, [typeLabel])

  // ** Custom select components
  const OptionComponent = ({ data, ...props }) => {
    return (
      <components.Option {...props}>
        <span className={`bullet bullet-${data.color} bullet-sm me-50`}></span>
        {data.label}
      </components.Option>
    )
  }

  const EventsDetails = eventsDetailsData?.find(Events => Events.id == eventId)

  // teachers
  const [teacherRowsOfPage, setTeacherRowsOfPage] = useState(50)

  const userParams = {
    RowsOfPage: teacherRowsOfPage ?? undefined
  }

  const allUsers = useQuery({
    queryKey: ['allUsers', userParams],
    queryFn: () => getAllUsers(userParams)
  })
  const allTeachersData = allUsers?.data?.data?.listUser?.filter(teacher => teacher?.userRoles?.includes('teacher'))

  useEffect(() => {
    if (!allUsers?.isPending) setTeacherRowsOfPage(allUsers?.data?.data?.totalCount)
  }, [allUsers?.data?.data?.totalCount])

  const eventType = [
    { id: 1, typeName: 'آنلاین' },
    { id: 2, typeName: 'حضوری' },
    { id: 3, typeName: 'وبینار' }
  ]

  // ** Select Options
  const options = {
    types: eventType?.length
      ? eventType?.map(type => {
          return {
            value: { typeId: type?.id, typeName: type?.typeName },
            label: type?.typeName
          }
        })
      : [],
    teachers: allTeachersData?.length
      ? allTeachersData?.map(teacher => {
          return {
            value: { userId: teacher?.id, teacherName: `${teacher?.fName} ${teacher?.lName}` },
            label: `${teacher?.fName} ${teacher?.lName}`
          }
        })
      : []
  }

  const [checkEventStatus, setCheckEventStatus] = useState(false)

  useEffect(() => {
    if (EventsDetails) {
      reset({
        title: EventsDetails.title ?? '',
        description: EventsDetails.description ?? '',
        capacity: EventsDetails.capacity ?? '',
        cost: EventsDetails.cost ?? '',
        meetingLink: EventsDetails.meetingLink ?? '',
        image: EventsDetails.image ?? null,
        address: EventsDetails.address ?? null
      })
      setCheckEventStatus(EventsDetails.isPublished)
      setLocation({
        lat: EventsDetails.latLocation,
        lng: EventsDetails.lngLocation
      })
      setStartPicker(new Date(EventsDetails.beginDate))

      const thisEventType = {
        value: { typeId: EventsDetails?.typeId, typeName: EventsDetails?.typeName },
        label: EventsDetails?.typeName
      }
      setTypeLabel(thisEventType)

      const thisEventTeacher = {
        value: { userId: EventsDetails.instructorId ?? '', teacherName: EventsDetails.instructorName ?? '' },
        label: EventsDetails.instructorName ?? ''
      }
      setTeacherLabel(thisEventTeacher)
    }
  }, [EventsDetails, reset])

  const eventRegistrations = useQuery({
    queryFn: () => getRegistrations(eventId),
    queryKey: ['eventRegistrations', eventId],
    enabled: eventId ? true : false
  })

  const acceptRegister = useMutation({
    mutationFn: putAcceptRegistration,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventRegistrations'] })
    }
  })

  const handleAcceptRegister = (user) => {
    const body = {
      id: user.id,
      isRegistered: !user.isRegistered
    }

    acceptRegister.mutate(body)
  }

  const sendMeetNotification = useMutation({
    mutationFn: async () => {
      const link = EventsDetails?.meetingLink
      if (!link) throw new Error('برای این رویداد لینک جلسه ثبت نشده است')

      const userIds = [
        ...new Set((eventRegistrations?.data || []).filter(r => r.isRegistered).map(r => Number(r.userId)))
      ]
      if (!userIds.length) throw new Error('هیچ ثبت نام کننده تایید شده ای وجود ندارد')

      const message = `رویداد ${EventsDetails.title} شروع شد: ${link}`
      await Promise.all(userIds.map(userId => postAddNotification({ message, userId })))

      return userIds.length
    },
    onSuccess: count => toast.success(`نوتیفیکیشن برای ${count} نفر ارسال شد`),
    onError: error => toast.error(error?.message || 'ارسال نوتیفیکیشن ناموفق بود')
  })

  const startEventMeet = () => {
    window.open(EventsDetails.meetingLink, '_blank')
    sendMeetNotification.mutate()
  }

  const coordinates = [
    EventsDetails?.latLocation ?? 36.597785770608105,
    EventsDetails?.lngLocation ?? 53.06447982788087
  ]

  const ImageUploader = ({ value, onChange, invalid }) => {
    const [isUploading, setIsUploading] = useState(false)

    const handleDrop = async (accepterFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        toast.error('فقط تضاویر JPG , PNG و WEBP تا حجم 5 مگ مجازند')
        return
      }

      const file = accepterFiles[0]
      if (!file) return

      setIsUploading(true)

      try {
        const formData = new FormData()

        formData.append('file', file)
        formData.append('upload_preset', UPLOAD_PRESENT)

        console.log('Upload preset:', formData.get('upload_preset'))

        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
          method: 'POST',
          body: formData
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data?.error?.message || 'خطا در آپلود تصویر')
        }

        onChange(data.secure_url)

        toast.success('تصویر با موفقیت آپلود شد')
      } catch (error) {
        console.error('image upload error:', error)
        toast.error(error.message || 'خطا در آپلود عکس')
      } finally {
        setIsUploading(false)
      }
    }

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept: { 'image/*': [] },
      multiple: false,
      maxSize: 5 * 1024 * 1024,
      disabled: isUploading,
      onDrop: handleDrop
    })

    return (
      <div>
        <div
          {...getRootProps()}
          className='text-center p-3'
          style={{
            border: `2px dashed ${invalid ? '#ea5455' : '#7367f0'}`,
            borderRadius: 8,
            cursor: isUploading ? 'wait' : 'pointer',
            background: isDragActive ? 'rgba(115, 103, 240, 0.08)' : 'transparent'
          }}
        >
          <input {...getInputProps()} />

          {isUploading ? (
            <div className='py-3'>
              <p className='mb-0'>درحال آپلود تصویر</p>
            </div>
          ) : value ? (
            <div>
              <img
                src={value}
                alt='پیش‌ نمایش تصویر رویداد'
                style={{ maxHeight: 180, maxWidth: '100%', borderRadius: 6 }}
              />
            </div>
          ) : (
            <div className='py-3'>
              <UploadCloud size={35} className='text-primary mb-1' />
              <h5>فایل را اینجا بکشید یا برای آپلود کلیک کنید</h5>
              <p className='text-muted mb-0'>تصویر را اینجا رها کنید یا برای انتخاب کلیک کنید</p>
            </div>
          )}
        </div>

        {value && (
          <Button
            type='button'
            color='flat-danger'
            size='sm'
            className='mt-50'
            disabled={isUploading}
            onClick={() => onChange(null)}
          >
            <X size={14} className='me-25' />
            حذف تصویر
          </Button>
        )}
      </div>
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
            <Row>
              <Col sm='12' className='mb-2'>
                <Label className='form-label'>تصویر رویداد</Label>
                <Controller
                  name='image'
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} invalid={!!errors.image} />
                  )}
                />
                {errors.image && <div className='text-danger small mt-50'>{errors.image.message}</div>}
              </Col>
            </Row>

            <div className='mb-1'>
              <Label className='form-label' for='event-title'>
                نام رویداد
              </Label>
              <Controller
                name='title'
                control={control}
                render={({ field }) => (
                  <Input id='event-title' placeholder='عنوان رویداد' invalid={!!errors.title} {...field} />
                )}
              />
              {errors.title && <FormFeedback>{errors.title.message}</FormFeedback>}
            </div>

            <div className='mb-1'>
              <Label className='form-label' for='event-description'>
                توضیحات رویداد
              </Label>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Input
                    id='event-description'
                    placeholder='توضیحات رویداد'
                    invalid={!!errors.description}
                    {...field}
                  />
                )}
              />
              {errors.description && <FormFeedback>{errors.description.message}</FormFeedback>}
            </div>

            <Row>
              <Col className='mb-1'>
                <Label className='form-label' for='event-capacity'>
                  ظرفیت رویداد
                </Label>
                <Controller
                  name='capacity'
                  control={control}
                  render={({ field }) => (
                    <Input
                      type='number'
                      id='event-capacity'
                      placeholder='ظرفیت رویداد'
                      invalid={!!errors.capacity}
                      {...field}
                    />
                  )}
                />
                {errors.capacity && <FormFeedback>{errors.capacity.message}</FormFeedback>}
              </Col>

              <Col className='mb-1'>
                <Label className='form-label' for='event-cost'>
                  هزینه رویداد
                </Label>
                <Controller
                  name='cost'
                  control={control}
                  render={({ field }) => (
                    <Input
                      type='number'
                      id='event-cost'
                      placeholder='هزینه رویداد'
                      invalid={!!errors.cost}
                      {...field}
                    />
                  )}
                />
                {errors.cost && <FormFeedback>{errors.cost.message}</FormFeedback>}
              </Col>
            </Row>

            <Row>
              <Col className='mb-1'>
                <Label className='form-label' for='title'>
                  مدرس رویداد <span className='text-danger'>*</span>
                </Label>
                <Select
                  id='course'
                  value={teacherLabel}
                  options={options?.teachers}
                  onChange={data => {
                    setTeacherLabel(data)
                  }}
                  isLoading={allUsers?.isPending}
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
                  placeholder='انتخاب کنید'
                />
              </Col>

              <Col className='mb-1'>
                <Label className='form-label' for='title'>
                  نوع رویداد <span className='text-danger'>*</span>
                </Label>
                <Select
                  id='course'
                  value={typeLabel}
                  options={options?.types}
                  onChange={data => {
                    setTypeLabel(data)
                  }}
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
                  placeholder='انتخاب کنید'
                />
              </Col>
            </Row>

            <Row>
              <Col className='mb-1'>
                <Label className='form-label' for='startDate'>
                  تاریخ شروع
                </Label>
                <Flatpickr
                  required
                  id='startDate'
                  name='startDate'
                  className='form-control'
                  onChange={date => setStartPicker(date[0])}
                  value={startPicker}
                  options={{
                    enableTime: false,
                    dateFormat: 'Y-m-d',
                    locale: 'fa'
                  }}
                />
              </Col>

              <Col className='mb-1'>
                <Label className='form-label' for='event-address'>
                  آدرس رویداد
                </Label>
                <Controller
                  name='address'
                  disabled={typeLabel?.value?.typeName !== 'حضوری'}
                  control={control}
                  render={({ field }) => (
                    <Input id='event-address' placeholder='آدرس رویداد' invalid={!!errors.address} {...field} />
                  )}
                />
                {errors.address && <FormFeedback>{errors.address.message}</FormFeedback>}
              </Col>
            </Row>

            <Col className='mb-1'>
              <Label className='form-label' for='event-meetingLink'>
                لینک جلسه رویداد
              </Label>
              <Controller
                name='meetingLink'
                disabled={typeLabel?.value?.typeName === 'حضوری'}
                control={control}
                render={({ field }) => (
                  <Input id='event-meetingLink' placeholder='لینک میت' invalid={!!errors.meetingLink} {...field} />
                )}
              />
              {errors.meetingLink && <FormFeedback>{errors.meetingLink.message}</FormFeedback>}
            </Col>

            {/* switch */}
            <div className='form-switch my-1'>
              <Input
                disabled={editEvents.isPending}
                id='event-status'
                type='switch'
                className='me-1'
                checked={checkEventStatus}
                name='customSwitch'
                onChange={e => setCheckEventStatus(e.target.checked)}
              />
              <Label className='form-label' for='event-status'>
                تغییر وضعیت انتشار رویداد
              </Label>
            </div>

            <div style={{ width: '100%' }} dir='ltr'>
              {coordinates && modalType == 'edit' ? (
                <LocationPicker
                  setLocation={setLocation}
                  coordinates={coordinates}
                  EventsDetailsData={eventsDetailsData}
                  markerPos={coordinates}
                />
              ) : (
                <LocationPicker
                  setLocation={setLocation}
                  coordinates={coordinates}
                  EventsDetailsData={eventsDetailsData}
                />
              )}
            </div>

            <div className='d-flex justify-content-between'>
              <Button
                type='submit'
                color='primary'
                disabled={loading || createEvents.isPending || editEvents.isPending}
              >
                {(loading || createEvents.isPending || editEvents.isPending) && <Spinner size='sm' className='me-50' />}
                {modalType == 'create' ? 'افزودن' : 'ویرایش'} رویداد
              </Button>
              <Button type='button' color='secondary' outline onClick={toggle} disabled={loading}>
                انصراف
              </Button>
            </div>
          </Form>
        ) : (
          <ListGroup key={EventsDetails?.id}>
            <div className='meetup-img-wrapper rounded-top text-center mb-2'>
              <img src={EventsDetails?.image} height='150' />
            </div>
            <Row>
              <Col>
                <ListGroupItem>{`نام رویداد : ${EventsDetails?.title}`}</ListGroupItem>
              </Col>
              <Col>
                <ListGroupItem>{`مدرس : ${EventsDetails?.instructorName}`}</ListGroupItem>
              </Col>
            </Row>
            <Col>
              <ListGroupItem>{`توضیحات : ${EventsDetails?.description}`}</ListGroupItem>
            </Col>
            <Row>
              <Col>
                <ListGroupItem>{`هزینه شرکت : ${EventsDetails?.cost} تومان`}</ListGroupItem>
              </Col>
              <Col>
                <ListGroupItem>{`نوع رویداد : ${EventsDetails?.typeName}`}</ListGroupItem>
              </Col>
            </Row>
            <Row>
              <Col>
                <ListGroupItem>{`ظرفیت : ${EventsDetails?.capacity}`}</ListGroupItem>
              </Col>
              <Col>
                <ListGroupItem>
                  تاریخ برگزاری :{' '}
                  {new Date(EventsDetails?.beginDate).toLocaleDateString('fa-IR-u-nu-latn', {
                    year: 'numeric',
                    month: 'long',
                    day: '2-digit'
                  })}
                </ListGroupItem>
              </Col>
            </Row>
            <Row>
              <Col>
                <ListGroupItem>وضعیت انتشار: {EventsDetails && ActiveDeActiveEvents(EventsDetails)}</ListGroupItem>
              </Col>
              <Col>
                <ListGroupItem>وضعیت برگزاری: {EventsDetails && eventStatus(EventsDetails)}</ListGroupItem>
              </Col>
            </Row>
            <Row>
              <Col>
                <ListGroupItem>
                  {EventsDetails?.typeName === 'حضوری'
                    ? `آدرس : ${EventsDetails?.address}`
                    : `لینک جلسه : ${EventsDetails?.meetingLink}`}
                </ListGroupItem>
              </Col>
            </Row>
            {EventsDetails?.typeName !== 'حضوری' && EventsDetails?.meetingLink && (
              <Button
                color='primary'
                className='my-1'
                disabled={sendMeetNotification.isPending}
                onClick={startEventMeet}
              >
                <Video size={16} className='me-50' />
                شروع میت و ارسال نوتیف
              </Button>
            )}

            <Card>
              <CardHeader
                onClick={() => setUserListIsOpen(!userListIsOpen)}
                className='d-flex justify-content-between align-items-center'
                style={{ cursor: 'pointer' }}
              >
                <h4 className='mb-0'>
                  <Users size={18} className='me-1' />
                  ثبت نام کنندگان
                </h4>

                <ChevronDown size={18} />
              </CardHeader>

              <Collapse isOpen={userListIsOpen}>
                <CardBody>
                  {eventRegistrations?.data?.length
                    ? eventRegistrations?.data?.map(user => (
                        <div
                          key={user.id}
                          className='d-flex justify-content-between align-items-center border-bottom py-2'
                        >
                          <div className='d-flex gap-2'>
                            <h6 className='mb-1'>{user?.userName}</h6>

                            <small>
                              {new Date(user.registeredAt).toLocaleDateString('fa-IR-u-nu-latn', {
                                year: 'numeric',
                                month: 'long',
                                day: '2-digit'
                              })}
                            </small>
                          </div>

                          <div className='d-flex align-items-center gap-1'>
                            <Label className='mb-0'>{user.isRegistered ? 'تایید شده' : 'در انتظار تایید'}</Label>

                            <div className='form-switch'>
                              <Input
                                type='switch'
                                checked={user.isRegistered}
                                onChange={() => handleAcceptRegister(user)}
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    : 'درخواستی وجود ندارد'}
                </CardBody>
              </Collapse>
            </Card>

            <div style={{ width: '100%' }} dir='ltr'>
              {EventsDetails?.latLocation ? (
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

export default EventsModal
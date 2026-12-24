// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** Third Party Components
import { X } from 'react-feather'
import toast from 'react-hot-toast'
import Flatpickr from 'react-flatpickr'
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr-jalali-support/dist/l10n/fa'
import Select, { components } from 'react-select' // eslint-disable-line
import PerfectScrollbar from 'react-perfect-scrollbar'
import { useForm } from 'react-hook-form'

// ** Reactstrap Imports
import {
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  Label,
  Input,
  Form,
  ListGroup,
  ListGroupItem,
  Spinner
} from 'reactstrap'

// ** Utils
import { selectThemeColors, isObjEmpty } from '@utils'

// ** Styles Imports
import '@styles/react/libs/react-select/_react-select.scss'
import '@styles/react/libs/flatpickr/flatpickr.scss'
import { getCoursesGroup } from '../../../utility/api/gat-data/GetCourses'
import { useMutation, useQuery } from '@tanstack/react-query'
import { fetchEventsAdmin, fetchEventsStudent, getSingleScheduleAccessList, setFormingForSchedual } from './store'
import { useNavigate } from 'react-router-dom'

const AddEventSidebar = props => {
  // ** Props
  const {
    open,
    store,
    dispatch,
    addEvent,
    selectEvent,
    handleAddEventSidebar,
    coursesAdminPending,
    coursesData,
    pageType
  } = props

  // ** Vars & Hooks
  const selectedEvent = store.selectedEvent,
    {
      formState: { errors }
    } = useForm({
      defaultValues: { title: '' }
    })

  const navigate = useNavigate()

  // ** States
  const [scheduleId, setScheduleId] = useState(null)
  const [groupName, setGroupName] = useState(null)
  const [courseLabel, setCourseLabel] = useState(null)
  const [groupLabel, setGroupLabel] = useState(null)
  const [startPicker, setStartPicker] = useState(new Date())
  const [startTimePicker, setStartTimePicker] = useState(new Date())
  const [endTimePicker, setEndTimePicker] = useState(new Date())
  const [weekCount, setWeekCount] = useState('')
  const [daysOfWeekCount, setDaysOfWeekCount] = useState('')
  const [checkAp, setCheckAp] = useState(false)

  // ** Select Options
  const options = {
    courses: coursesData?.length
      ? coursesData?.map(course => {
          return {
            value: { courseId: course?.courseId, teacherId: course?.teacherId },
            label: course?.title
          }
        })
      : []
  }

  // courses group
  const groupParams = {
    TeacherId: courseLabel?.value?.teacherId,
    CourseId: courseLabel?.value?.courseId
  }

  const coursesGroup = useQuery({
    queryKey: ['coursesAdmin', groupParams, courseLabel],
    queryFn: () => getCoursesGroup(groupParams),
    enabled: courseLabel ? true : false
  })
  const groupData = coursesGroup?.data?.data

  const groupOptions = {
    groups: groupData?.length
      ? groupData?.map(course => {
          return {
            value: course?.groupId,
            label: course?.groupName
          }
        })
      : []
  }

  const singleScheduleAccessList = useQuery({
    queryKey: ['coursesAdmin', scheduleId],
    queryFn: () => getSingleScheduleAccessList(scheduleId),
    enabled: scheduleId ? true : false
  })
  const scheduleStudentData = singleScheduleAccessList?.data?.data

  const studentsList = {
    students: scheduleStudentData?.length
      ? scheduleStudentData?.map(student => {
          return {
            value: student?.userId,
            label: student?.gmail
          }
        })
      : []
  }

  const formingForSchedule = useMutation({
    mutationFn: setFormingForSchedual,
    onSuccess: async () => {
      if (pageType == "admin") {
        await dispatch(fetchEventsAdmin(store.selectedCalendars))
      } else if (pageType == "student") {
        await dispatch(fetchEventsStudent(store.selectedCalendars))
      }
      toast.success('حضور غیاب کلاس اپدیت شد')
      setCheckAp(!checkAp)
    },
    onError: error => {
      toast.error(error)
    }
  })

  const handleEventsAp = () => {
    const body = {
      active: !checkAp,
      id: scheduleId
    }
    if (scheduleId) {
      formingForSchedule.mutate(body)
    } else {
      toast.error('آیدی بازه زمانی یافت نشد')
    }
  }

  // ** Custom select components
  const OptionComponent = ({ data, ...props }) => {
    return (
      <components.Option {...props}>
        <span className={`bullet bullet-${data.color} bullet-sm me-50`}></span>
        {data.label}
      </components.Option>
    )
  }

  const formatTime = date => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

  // ** Adds New Event
  const handleAddEvent = async () => {
    if (!courseLabel) {
      toast.error('لطفاً دوره را انتخاب کنید')
      return
    }

    const obj = {
      currentCurseId: courseLabel?.value?.courseId,
      courseGroupId: groupLabel?.value,
      startDate: startPicker.toISOString(),
      startTime: formatTime(startTimePicker),
      endTime: formatTime(endTimePicker),
      weekNumber: weekCount.length ? Number(weekCount) : undefined,
      rowEffect: daysOfWeekCount.length ? Number(daysOfWeekCount) : undefined
    }

    try {
      await dispatch(addEvent(obj)).unwrap()
      // await refetchEvents()
      handleAddEventSidebar()
      toast.success('زمان بندی اضافه شد')
    } catch (error) {
      toast.error(error?.message || 'خطا در ثبت زمان بندی')
      console.log("Add Event Error:", error);
    }
  }

  // ** Reset Input Values on Close
  const handleResetInputValues = () => {
    dispatch(selectEvent({}))
    setScheduleId(null)
    setGroupName(null)
    setCourseLabel(null)
    setGroupLabel(null)
    setStartPicker(new Date())
    setStartTimePicker(new Date())
    setEndTimePicker(new Date())
    setWeekCount('')
    setDaysOfWeekCount('')
    setCheckAp(false)
  }

  // ** Set sidebar fields
  const handleSelectedEvent = () => {
    if (!isObjEmpty(selectedEvent)) {
      console.log(selectedEvent)

      setScheduleId(selectedEvent.id)

      setGroupName(selectedEvent.title)

      setCheckAp(selectedEvent.extendedProps.ap ?? false)

      setStartPicker(new Date(selectedEvent.start))

      const startTime = selectedEvent.extendedProps.startTime
      const endTime = selectedEvent.extendedProps.endTime

      if (startTime) {
        const [hours, minutes] = startTime.split(':')
        const startHour = new Date(selectedEvent.start)

        startHour.setHours(Number(hours), Number(minutes), 0, 0)
        setStartTimePicker(startHour)
      } else {
        setStartTimePicker(selectedEvent.start)
      }

      if (endTime) {
        const [hours, minutes] = endTime.split(':')
        const endHour = new Date(selectedEvent.start)

        endHour.setHours(Number(hours), Number(minutes), 0, 0)
        setEndTimePicker(endHour)
      } else {
        setEndTimePicker(selectedEvent.start)
      }
    }
  }

  // ** Close BTN
  const CloseBtn = <X className='cursor-pointer' size={15} onClick={handleAddEventSidebar} />

  return (
    <Modal
      isOpen={open}
      className='sidebar-lg'
      toggle={handleAddEventSidebar}
      onOpened={handleSelectedEvent}
      onClosed={handleResetInputValues}
      contentClassName='p-0 overflow-hidden'
      modalClassName='modal-slide-in event-sidebar'
    >
      <ModalHeader className='mb-1' toggle={handleAddEventSidebar} close={CloseBtn} tag='div'>
        <h5 className='modal-title'>
          {selectedEvent && selectedEvent.title && selectedEvent.title.length ? 'جزییات' : 'اضافه کردن'} بازه زمانی
        </h5>
      </ModalHeader>
      <PerfectScrollbar options={{ wheelPropagation: false }}>
        <ModalBody className='flex-grow-1 pb-sm-0 pb-3'>
          {isObjEmpty(selectedEvent) || !selectedEvent?.title?.length ? (
            <Form
              onSubmit={e => {
                e.preventDefault()
                handleAddEvent()
              }}
            >
              <div className='mb-1'>
                <Label className='form-label' for='title'>
                  انتخاب دوره <span className='text-danger'>*</span>
                </Label>
                <Select
                  id='course'
                  value={courseLabel}
                  options={options?.courses}
                  onChange={data => {
                    setCourseLabel(data)
                    setGroupLabel(null)
                  }}
                  theme={selectThemeColors}
                  isLoading={coursesAdminPending}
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
              </div>

              <div className='mb-1'>
                <Label className='form-label' for='group'>
                  انتخاب گروه دوره
                </Label>
                <Select
                  id='group'
                  value={groupLabel}
                  options={groupOptions?.groups}
                  onChange={setGroupLabel}
                  theme={selectThemeColors}
                  isLoading={coursesGroup?.isPending}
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
              </div>

              <div className='mb-1'>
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
              </div>

              <div className='mb-1'>
                <Label className='form-label' for='startTime'>
                  زمان شروع
                </Label>
                <Flatpickr
                  required
                  id='startTime'
                  // tag={Flatpickr}
                  name='startTime'
                  className='form-control'
                  onChange={date => setStartTimePicker(date[0])}
                  value={startTimePicker}
                  options={{
                    enableTime: true,
                    noCalendar: true,
                    dateFormat: 'H:i',
                    time_24hr: true,
                    locale: 'fa'
                  }}
                />
              </div>

              <div className='mb-1'>
                <Label className='form-label' for='endTime'>
                  زمان پایان
                </Label>
                <Flatpickr
                  required
                  id='endTime'
                  // tag={Flatpickr}
                  name='endTime'
                  className='form-control'
                  onChange={date => setEndTimePicker(date[0])}
                  value={endTimePicker}
                  options={{
                    enableTime: true,
                    noCalendar: true,
                    dateFormat: 'H:i',
                    time_24hr: true,
                    locale: 'fa'
                  }}
                />
              </div>

              <div className='mb-1'>
                <Label className='form-label' for='weekCount'>
                  تعداد هفته
                </Label>
                <Input
                  required
                  type='number'
                  id='weekCount'
                  name='weekCount'
                  min={0}
                  value={weekCount}
                  onChange={e => setWeekCount(e.target.value)}
                  placeholder='تعداد هفته ها را وارد کنید'
                />
              </div>

              <div className='mb-1'>
                <Label className='form-label' for='daysOfWeekCount'>
                  تعداد جلسات در طول هفته
                </Label>
                <Input
                  required
                  type='number'
                  id='daysOfWeekCount'
                  name='daysOfWeekCount'
                  min={0}
                  max={7}
                  value={daysOfWeekCount}
                  onChange={e => {
                    const value = e.target.value
                    if (value === '' || (Number(value) >= 0 && Number(value) <= 7)) {
                      setDaysOfWeekCount(value)
                    }
                  }}
                  placeholder='تعداد جلسات در طول هفته را انتخاب کنید'
                />
              </div>

              <div className='d-flex mb-1'>
                <Button className='me-1' type='submit' color='primary'>
                  اضافه کردن
                </Button>
                <Button color='secondary' type='reset' onClick={handleAddEventSidebar} outline>
                  انصراف
                </Button>
              </div>
            </Form>
          ) : (
            <Fragment>
              <ListGroup>
                <ListGroupItem>{`نام گروه : ${groupName}`}</ListGroupItem>
                <ListGroupItem>
                  {`تاریخ شروع : ${startPicker.toLocaleDateString('fa-IR', { numberingSystem: 'latn' })}`}
                </ListGroupItem>
                <ListGroupItem>
                  {`ساعت شروع : ${startTimePicker.toLocaleTimeString('fa-IR', {
                    numberingSystem: 'latn',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`}
                </ListGroupItem>
                <ListGroupItem>{`ساعت پایان : ${endTimePicker.toLocaleTimeString('fa-IR', {
                  numberingSystem: 'latn',
                  hour: '2-digit',
                  minute: '2-digit'
                })}`}</ListGroupItem>
                <ListGroupItem>{`وضعیت حضور و غیاب : ${checkAp == true ? 'باز' : 'بسته'}`}</ListGroupItem>

                <div className='mb-1'>
                  <Select
                    id='students'
                    value={groupLabel}
                    options={studentsList?.students}
                    theme={selectThemeColors}
                    isLoading={singleScheduleAccessList?.isPending}
                    className='react-select'
                    classNamePrefix='select'
                    menuPortalTarget={document.body}
                    onChange={e => navigate(`/users/detail/${e.value}`)}
                    menuPosition='fixed'
                    styles={{
                      menuPortal: base => ({ ...base, zIndex: 9999 })
                    }}
                    components={{
                      Option: OptionComponent
                    }}
                    placeholder='لیست دانشجو ها'
                  />
                </div>

                {/* switch */}
                <div className='form-switch my-1'>
                  <Input
                    disabled={formingForSchedule.isPending}
                    id='allDay'
                    type='switch'
                    className='me-1'
                    checked={checkAp}
                    name='customSwitch'
                    onChange={handleEventsAp}
                  />
                  <Label className='form-label' for='allDay'>
                    تغییر وضعیت حضور و غیاب
                    {formingForSchedule.isPending && <Spinner color='primary' size='sm' className='ms-1' />}
                  </Label>
                </div>
              </ListGroup>

              {/* <Button className='me-1 mt-5' color='primary' onClick={handleUpdateEvent}>
            تغییر وضعیت حضور و غیاب
          </Button> */}
              <Button className='me-1 mt-5' onClick={handleAddEventSidebar} outline>
                بستن
              </Button>
            </Fragment>
          )}
        </ModalBody>
      </PerfectScrollbar>
    </Modal>
  )
}

export default AddEventSidebar

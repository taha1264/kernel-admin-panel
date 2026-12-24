// ** React Imports
import { Fragment, useState, useEffect } from 'react'

// ** Third Party Components
import classnames from 'classnames'
import { Row, Col } from 'reactstrap'

// ** Calendar App Component Imports
import SidebarLeft from '../@core/components/calendar/SidebarLeft'
import Calendar from '../@core/components/calendar/Calendar'
import AddEventSidebar from '../@core/components/calendar/AddEventSidebar'

// ** Custom Hooks
import { useRTL } from '@hooks/useRTL'

// ** Store & Actions
import { useSelector, useDispatch } from 'react-redux'
import {
  selectEvent,
  updateEvent,
  updateFilter,
  updateAllFilters,
  addEvent,
  removeEvent,
  fetchEventsAdmin,
  fetchEventsTeacher,
  fetchEventsStudent,
  clearEvents
} from '../@core/components/calendar/store'

// ** Styles
import '@styles/react/apps/app-calendar.scss'
import { useQuery } from '@tanstack/react-query'
import { getCoursesAdmin } from '../utility/api/gat-data/GetCourses'
import { useParams } from 'react-router-dom'
import { getAllUsers } from '../utility/api/gat-data/GetProfile'
import toast from 'react-hot-toast'

// ** CalendarColors
const calendarsColor = {
  Business: 'primary',
  Holiday: 'success',
  Personal: 'danger',
  Family: 'warning',
  ETC: 'info'
}

const Schedule = () => {
  const pageParams = useParams()
  const pageType = pageParams.pageType

  const userRoles = localStorage.getItem('userRoles') ?? ''

  // ** Variables
  const dispatch = useDispatch()
  const store = useSelector(state => state.appCalendar)

  // ** states
  const [calendarApi, setCalendarApi] = useState(null)
  const [addSidebarOpen, setAddSidebarOpen] = useState(false)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)

  // ** Hooks
  const [isRtl] = useRTL()

  // ** AddEventSidebar Toggle Function
  const handleAddEventSidebar = () => setAddSidebarOpen(!addSidebarOpen)

  // ** LeftSidebar Toggle Function
  const toggleSidebar = val => setLeftSidebarOpen(val)

  // ** Blank Event Object
  const blankEvent = {
    title: '',
    start: '',
    end: '',
    allDay: false,
    url: '',
    extendedProps: {
      calendar: '',
      guests: [],
      location: '',
      description: ''
    }
  }

  // ** refetchEvents
  const refetchEvents = () => {
    if (calendarApi !== null) {
      calendarApi.refetchEvents()
    }
  }

  const [courseLabel, setCourseLabel] = useState(null)
  const [startPicker, setStartPicker] = useState()
  const [endPicker, setEndPicker] = useState()

  useEffect(() => {
    setCourseLabel(null)
    setStartPicker()
    setEndPicker()
  }, [pageType])

  // ** Fetch Events On Mount
  useEffect(() => {
    if (pageType == 'admin') {
      dispatch(
        fetchEventsAdmin({
          calendars: store.selectedCalendars,
          params: {
            courseId: courseLabel?.value,
            startDate: startPicker?.toISOString(),
            endDate: endPicker?.toISOString()
          }
        })
      )
    } else if (pageType == 'teacher') {
      if (userRoles.includes('teacher')) {
        dispatch(
          fetchEventsTeacher({
            calendars: store.selectedCalendars,
            params: {
              startDate: startPicker?.toISOString(),
              endDate: endPicker?.toISOString()
            }
          })
        )
      } else {
        toast.error('برای دیدن رویداد های این صفحه باید رول استاد داشته باشی')
        dispatch(clearEvents())
        return
      }
    } else {
      if (!courseLabel?.value) {
        toast("ابتدا یک دانشجو را از لیست دانشچو ها انتخاب کنید")
        dispatch(clearEvents())
        return
      } else {
        dispatch(
          fetchEventsStudent({
            calendars: store.selectedCalendars,
            params: {
              StudentId: courseLabel?.value ?? undefined,
              startDate: startPicker?.toISOString(),
              endDate: endPicker?.toISOString()
            }
          })
        )
      }
    }
  }, [courseLabel, startPicker, endPicker, pageType])

  // courses
  const [rowsOfPage, setRowsOfPage] = useState(50)

  const params = {
    RowsOfPage: rowsOfPage ?? undefined
  }

  const coursesAdmin = useQuery({
    queryKey: ['coursesAdmin', params],
    queryFn: () => getCoursesAdmin(params)
  })
  const coursesData = coursesAdmin?.data?.data?.courseDtos

  useEffect(() => {
    if (!coursesAdmin?.isPending) setRowsOfPage(coursesAdmin?.data?.data?.totalCount)
  }, [coursesAdmin?.data?.data?.totalCount])

  // users
  const [userRowsOfPage, setUserRowsOfPage] = useState(50)

  const userParams = {
    RowsOfPage: userRowsOfPage ?? undefined
  }

  const allUsers = useQuery({
    queryKey: ['allUsers', userParams],
    queryFn: () => getAllUsers(userParams)
  })
  const allUsersData = allUsers?.data?.data?.listUser?.filter(user => user?.userRoles?.includes('student'))

  useEffect(() => {
    if (!allUsers?.isPending) setUserRowsOfPage(allUsers?.data?.data?.totalCount)
  }, [allUsersData])

  return (
    <Fragment>
      <div className='app-calendar overflow-hidden border'>
        <Row className='g-0'>
          <Col
            id='app-calendar-sidebar'
            className={classnames('col app-calendar-sidebar flex-grow-0 overflow-hidden d-flex flex-column', {
              show: leftSidebarOpen
            })}
          >
            <SidebarLeft
              store={store}
              dispatch={dispatch}
              updateFilter={updateFilter}
              toggleSidebar={toggleSidebar}
              updateAllFilters={updateAllFilters}
              handleAddEventSidebar={handleAddEventSidebar}
              coursesAdminPending={coursesAdmin.isPending}
              coursesData={pageType == 'admin' ? coursesData : pageType == 'student' && allUsersData}
              courseLabel={courseLabel}
              setCourseLabel={setCourseLabel}
              startPicker={startPicker}
              setStartPicker={setStartPicker}
              endPicker={endPicker}
              setEndPicker={setEndPicker}
              pageType={pageType}
            />
          </Col>
          <Col className='position-relative'>
            <Calendar
              isRtl={isRtl}
              store={store}
              dispatch={dispatch}
              blankEvent={blankEvent}
              calendarApi={calendarApi}
              selectEvent={selectEvent}
              updateEvent={updateEvent}
              toggleSidebar={toggleSidebar}
              calendarsColor={calendarsColor}
              setCalendarApi={setCalendarApi}
              handleAddEventSidebar={handleAddEventSidebar}
            />
          </Col>
          <div
            className={classnames('body-content-overlay', {
              show: leftSidebarOpen === true
            })}
            onClick={() => toggleSidebar(false)}
          ></div>
        </Row>
      </div>
      <AddEventSidebar
        store={store}
        dispatch={dispatch}
        addEvent={addEvent}
        open={addSidebarOpen}
        selectEvent={selectEvent}
        updateEvent={updateEvent}
        removeEvent={removeEvent}
        calendarApi={calendarApi}
        refetchEvents={refetchEvents}
        calendarsColor={calendarsColor}
        handleAddEventSidebar={handleAddEventSidebar}
        coursesAdminPending={coursesAdmin.isPending}
        coursesData={coursesData}
        pageType={pageType}
      />
    </Fragment>
  )
}

export default Schedule

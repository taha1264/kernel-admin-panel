// ** React Import
import { useEffect, useRef, memo } from 'react'

// ** Full Calendar & it's Plugins
import '@fullcalendar/react/dist/vdom'
import FullCalendar from '@fullcalendar/react'
import listPlugin from '@fullcalendar/list'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
// import moment, { locale } from 'moment-jalaali'
import 'moment/locale/fa'

// ** Third Party Components
import { Menu } from 'react-feather'
import { Card, CardBody, Spinner } from 'reactstrap'

const Calendar = props => {
  // ** Refs
  const calendarRef = useRef(null)

  // ** Props
  const {
    store,
    isRtl,
    dispatch,
    calendarApi,
    setCalendarApi,
    handleAddEventSidebar,
    blankEvent,
    toggleSidebar,
    selectEvent
  } = props

  // ** UseEffect checks for CalendarAPI Update
  useEffect(() => {
    if (calendarApi === null) {
      setCalendarApi(calendarRef.current.getApi())
    }
  }, [calendarApi])

  // ** calendarOptions(Props)
  const calendarOptions = {
    events: store.events.length
      ? store.events.map(event => {
          const start = new Date(event.startDate)

          const [startHours, startMinutes] = event.startTime.split(':')
          const [endHours, endMinutes] = event.endTime.split(':')

          const startTime = new Date(start)
          startTime.setHours(Number(startHours), Number(startMinutes), 0, 0)

          const endTime = new Date(start)
          endTime.setHours(Number(endHours), Number(endMinutes), 0, 0)

          return {
            id: event.id,
            title: event.coursegroup?.groupName ?? "بازه زمانی ناشناس",
            start: startTime,
            end: endTime,
            allDay: false,
            extendedProps: {
              ap: event.AP,
              startTime: event.startTime,
              endTime: event.endTime
            }
          }
        })
      : [],
    plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin],
    initialView: 'dayGridMonth',
    headerToolbar: {
      start: 'sidebarToggle, prev,next, title',
      end: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
    },
    /*
      Enable dragging and resizing event
      ? Docs: https://fullcalendar.io/docs/editable
    */
    editable: false,

    /*
      Enable resizing event from start
      ? Docs: https://fullcalendar.io/docs/eventResizableFromStart
    */
    eventResizableFromStart: false,

    /*
      Automatically scroll the scroll-containers during event drag-and-drop and date selecting
      ? Docs: https://fullcalendar.io/docs/dragScroll
    */
    dragScroll: false,

    /*
      Max number of events within a given day
      ? Docs: https://fullcalendar.io/docs/dayMaxEvents
    */
    dayMaxEvents: 2,

    /*
      Determines if day names and week names are clickable
      ? Docs: https://fullcalendar.io/docs/navLinks
    */
    navLinks: true,

    eventClassNames() {
      // eslint-disable-next-line no-underscore-dangle

      return [
        // Background Color
        `bg-light-primary`
      ]
    },

    eventClick({ event: clickedEvent }) {
      dispatch(selectEvent(clickedEvent))
      handleAddEventSidebar()

      // * Only grab required field otherwise it goes in infinity loop
      // ! Always grab all fields rendered by form (even if it get `undefined`) otherwise due to Vue3/Composition API you might get: "object is not extensible"
      // event.value = grabEventDataFromEventApi(clickedEvent)

      // eslint-disable-next-line no-use-before-define
      // isAddNewEventSidebarActive.value = true
    },

    customButtons: {
      sidebarToggle: {
        text: <Menu className='d-xl-none d-block' />,
        click() {
          toggleSidebar(true)
        }
      }
    },

    dateClick(info) {
      const ev = blankEvent
      ev.start = info.date
      ev.end = info.date
      dispatch(selectEvent(ev))
      handleAddEventSidebar()
    },

    /*
      Handle event drop (Also include dragged event)
      ? Docs: https://fullcalendar.io/docs/eventDrop
      ? We can use `eventDragStop` but it doesn't return updated event so we have to use `eventDrop` which returns updated event
    */
    // eventDrop({ event: droppedEvent }) {
    //   dispatch(updateEvent(droppedEvent))
    //   toast.success('Event Updated')
    // },

    /*
      Handle event resize
      ? Docs: https://fullcalendar.io/docs/eventResize
    */
    // eventResize({ event: resizedEvent }) {
    //   dispatch(updateEvent(resizedEvent))
    //   toast.success('Event Updated')
    // },

    ref: calendarRef,

    // Get direction from app state (store)
    direction: isRtl ? 'rtl' : 'ltr',
    locale: 'fa',
    buttonText: {
      month: 'ماهانه',
      week: 'هفتگی',
      day: 'روزانه',
      list: 'لیست'
    }
  }

  return (
    <Card className='shadow-none border-0 mb-0 rounded-0'>
      <CardBody className='pb-0'>
        {store.loading ? (
          <div className='d-flex justify-content-center align-items-center' style={{ height: '500px' }}>
            <Spinner color='primary' />
          </div>
        ) : (
          <FullCalendar {...calendarOptions} />
        )}
      </CardBody>
    </Card>
  )
}

export default memo(Calendar)

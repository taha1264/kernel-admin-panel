// ** React Imports
import { Fragment } from 'react'

// ** Reactstrap Imports
import { Card, CardBody, Button, Input, Label } from 'reactstrap'
import Select, { components } from 'react-select' // eslint-disable-line
import Flatpickr from 'react-flatpickr'

// ** illustration import
import illustration from '@src/assets/images/pages/calendar-illustration.png'

const SidebarLeft = props => {
  // ** Props
  const {
    handleAddEventSidebar,
    toggleSidebar,
    coursesAdminPending,
    coursesData,
    courseLabel,
    setCourseLabel,
    startPicker,
    setStartPicker,
    endPicker,
    setEndPicker,
    pageType
  } = props

  // ** Function to handle Add Event Click
  const handleAddEventClick = () => {
    toggleSidebar(false)
    handleAddEventSidebar()
  }

  // ** Select Options
  const options = {
    courses: coursesData?.length
      ? coursesData?.map(course => {
          if (pageType == 'admin') {
            return {
              value: course?.courseId,
              label: course?.title
            }
          } else if (pageType == 'student') {
            return {
              value: course?.id,
              label: `${course?.fName} ${course?.lName}`
            }
          }
        })
      : []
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

  return (
    <Fragment>
      <Card className='sidebar-wrapper shadow-none'>
        <CardBody className='card-body d-flex justify-content-center my-sm-0 mb-3'>
          <Button color='primary' block onClick={handleAddEventClick}>
            <span className='align-middle'>اضافه کردن بازه زمانی</span>
          </Button>
        </CardBody>
        <CardBody>
          {pageType !== 'teacher' && (
            <div className='mb-1'>
              <Label className='form-label' for='courseSchedule'>
                {pageType == 'admin' ? ' لیست دوره ها ' : ' لیست دانشجو ها '}
              </Label>
              <Select
                id='courseSchedule'
                value={courseLabel}
                options={options?.courses}
                onChange={data => {
                  setCourseLabel(data)
                }}
                isLoading={coursesAdminPending}
                className='react-select'
                classNamePrefix='select'
                isClearable={true}
                menuPortalTarget={document.body}
                menuPosition='fixed'
                styles={{
                  menuPortal: base => ({ ...base, zIndex: 9999 })
                }}
                components={{
                  Option: OptionComponent
                }}
                placeholder={pageType == 'admin' ? 'انتخاب دوره ' : 'انتخاب دانشجو '}
              />
            </div>
          )}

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
              placeholder='تاریخ شروع را انتخاب کنید'
            />
          </div>

          <div className='mb-1'>
            <Label className='form-label' for='startDate'>
              تاریخ پایان
            </Label>
            <Flatpickr
              required
              id='startDate'
              name='startDate'
              className='form-control'
              onChange={date => setEndPicker(date[0])}
              value={endPicker}
              options={{
                enableTime: false,
                dateFormat: 'Y-m-d',
                locale: 'fa'
              }}
              placeholder='تاریخ پایان را انتخاب کنید'
            />
          </div>
        </CardBody>
      </Card>
      <div className='mt-auto'>
        <img className='img-fluid' src={illustration} alt='illustration' />
      </div>
    </Fragment>
  )
}

export default SidebarLeft

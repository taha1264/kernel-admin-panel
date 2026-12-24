// ** React Imports
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

// ** Third Party
import toast from 'react-hot-toast'
import { Users, AlignJustify, Send, Book, CreditCard, Box, UserCheck, Briefcase, ArrowRight } from 'react-feather'
import { Alert, Button, Col, Nav, NavItem, NavLink, Row, Spinner } from 'reactstrap'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Components & Utils
import CourseInfoTab from '../@core/components/courseDetails/CourseInfoTab'
import CourseDetailRightCard from '../@core/components/courseDetails/CourseDetailRightCard'
import CourseComments from '../@core/components/courseDetails/CourseComments'
import CourseReserves from '../@core/components/courseDetails/CourseReserves'
import CoursePayments from '../@core/components/courseDetails/CoursePayments'
import CourseGroups from '../@core/components/courseDetails/CourseGroups'
import CourseSocials from '../@core/components/courseDetails/CourseSocials'
import CourseAssistants from '../@core/components/courseDetails/CourseAssistants'
import CourseTasks from '../@core/components/courseDetails/CourseTasks'
import CourseTechnologyModal from '../@core/components/courses/CourseTechnologyModal'
import CourseStatusModal from '../@core/components/courses/CourseStatusModal'
import { getCourseDetail } from '../utility/api/gat-data/GetCourses'
import { putActiveAndDeActiveCourse } from '../utility/api/put/ActiveDeActiveCourse'
import { assertOk, getErrorMessage } from '../utility/api'
import { mapCourseDetail } from '../utility/mapCourse'
import { shouldRetry } from '../utility/hooks/shouldRetry'
import CourseAiAnalysisModal from '../@core/components/courses/CourseAiAnalysisModal'

const tabs = [
  { id: 'detail', title: 'جزئیات دوره', icon: <AlignJustify size={16} /> },
  { id: 'views', title: 'دیدگاه ها', icon: <Send size={16} /> },
  { id: 'reserves', title: 'رزرو ها', icon: <Book size={16} /> },
  { id: 'payments', title: 'پرداخت ها', icon: <CreditCard size={16} /> },
  { id: 'groups', title: 'گروه ها', icon: <Box size={16} /> },
  { id: 'social', title: 'گروه های اجتماعی', icon: <Users size={16} /> },
  { id: 'assistants', title: 'دستیاران', icon: <UserCheck size={16} /> },
  { id: 'tasks', title: 'وظایف دستیاران', icon: <Briefcase size={16} /> }
]

const TAB_COMPONENTS = {
  views: CourseComments,
  reserves: CourseReserves,
  payments: CoursePayments,
  groups: CourseGroups,
  social: CourseSocials,
  assistants: CourseAssistants,
  tasks: CourseTasks
}

const CourseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // ** States
  const [activeTab, setActiveTab] = useState('detail')
  const [isTechOpen, setIsTechOpen] = useState(false)
  const [isStatusOpen, setIsStatusOpen] = useState(false)
  const [isAiOpen, setIsAiOpen] = useState(false)

  // Data
  const courseDetail = useQuery({
    queryKey: ['courseDetail', id],
    queryFn: ({ signal }) => getCourseDetail(id, { signal }),
    select: mapCourseDetail,
    retry: shouldRetry
  })
  const course = courseDetail?.data

  // Mutations
  const changeActive = useMutation({
    mutationFn: async body => {
      const { data } = await putActiveAndDeActiveCourse(body)
      return assertOk(data, 'تغییر وضعیت دوره انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'تغییرات اعمال شد')
      queryClient.invalidateQueries({ queryKey: ['courseDetail', id] })
      queryClient.invalidateQueries({ queryKey: ['coursesAdmin'] })
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const goToList = () => navigate('/courses/list')

  if (courseDetail.isPending) {
    return (
      <div className='text-center py-5'>
        <Spinner color='primary' />
      </div>
    )
  }

  if (courseDetail.isError) {
    const notFound = courseDetail.error?.response?.status === 404

    return (
      <Alert color='danger'>
        <div className='alert-body d-flex justify-content-between align-items-center'>
          <span>{notFound ? 'دوره‌ای با این شناسه پیدا نشد' : getErrorMessage(courseDetail.error)}</span>
          <div>
            {!notFound && (
              <Button
                size='sm'
                color='danger'
                outline
                className='me-1'
                disabled={courseDetail.isFetching}
                onClick={() => courseDetail.refetch()}
              >
                تلاش مجدد
              </Button>
            )}
            <Button size='sm' color='secondary' outline onClick={goToList}>
              بازگشت به لیست
            </Button>
          </div>
        </div>
      </Alert>
    )
  }

  const ActiveTabContent = TAB_COMPONENTS[activeTab]

  return (
    <Row dir='rtl'>
      <Col xl='4' lg='5'>
        <CourseDetailRightCard
          course={course}
          isChanging={changeActive.isPending}
          onToggleActive={() => changeActive.mutate({ id: course.id, active: !course.isActive })}
          onOpenTech={() => setIsTechOpen(true)}
          onOpenStatus={() => setIsStatusOpen(true)}
          onOpenAi={() => setIsAiOpen(true)}
        />
      </Col>

      <Col xl='8' lg='7'>
        <Nav pills className='mb-2 flex-wrap'>
          {tabs.map(tab => (
            <NavItem key={tab.id}>
              <NavLink
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className='d-flex align-items-center'
              >
                {tab.icon}
                <span className='ms-50'>{tab.title}</span>
              </NavLink>
            </NavItem>
          ))}
          <NavItem className='ms-auto'>
            <NavLink onClick={goToList} className='d-flex align-items-center'>
              <ArrowRight size={16} />
              <span className='ms-50'>بازگشت</span>
            </NavLink>
          </NavItem>
        </Nav>

        {ActiveTabContent ? <ActiveTabContent /> : <CourseInfoTab course={course} />}
      </Col>

      <CourseTechnologyModal isOpen={isTechOpen} toggle={() => setIsTechOpen(false)} courseId={id} />

      <CourseStatusModal
        isOpen={isStatusOpen}
        toggle={() => setIsStatusOpen(false)}
        courseId={id}
        currentStatusId={course.statusId}
      />
      <CourseAiAnalysisModal isOpen={isAiOpen} toggle={() => setIsAiOpen(false)} course={course} />
    </Row>
  )
}

export default CourseDetail

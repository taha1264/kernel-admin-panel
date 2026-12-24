// ** Third Party
import { Users, Book, UserCheck, MessageSquare } from 'react-feather'
import { Card, CardBody, Row, Col } from 'reactstrap'

// ** Components
import Avatar from '@components/avatar'
import CourseDescription from './CourseDescription'

// ** Styles
import './course-description.scss'

const formatNumber = n => Number(n || 0).toLocaleString('fa-IR')

const StatCard = ({ icon, color, value, label }) => (
  <Card className='mb-2'>
    <CardBody className='text-center py-2'>
      <Avatar color={`light-${color}`} icon={icon} className='mb-1' size='lg' />
      <h3 className='fw-bolder mb-25'>{formatNumber(value)}</h3>
      <small className='text-muted'>{label}</small>
    </CardBody>
  </Card>
)

const CourseInfoTab = ({ course }) => {
  const stats = [
    { icon: <MessageSquare size={20} />, color: 'primary', value: course.commentCount, label: 'تعداد کامنت ها' },
    { icon: <UserCheck size={20} />, color: 'success', value: course.studentCount, label: 'تعداد دانشجویان' },
    { icon: <Book size={20} />, color: 'warning', value: course.reserveCount, label: 'تعداد رزرو ها' },
    { icon: <Users size={20} />, color: 'info', value: course.capacity, label: 'ظرفیت دوره' }
  ]

  return (
    <>
      <Row>
        {stats.map(stat => (
          <Col sm='6' xl='3' key={stat.label}>
            <StatCard {...stat} />
          </Col>
        ))}
      </Row>

      <Card>
        <CardBody>
          <h3 className='mb-2'>جزئیات دوره</h3>

          <h5 className='text-muted'>عنوان دوره</h5>
          <p className='fw-bold mb-2'>{course.title}</p>

          {course.shortDescription && (
            <>
              <h5 className='text-muted'>توضیحات کوتاه</h5>
              <p className='mb-2'>{course.shortDescription}</p>
            </>
          )}

          <h5 className='text-muted'>توضیحات دوره</h5>
          <div className='course-description'>
            <CourseDescription value={course.description} />
          </div>
        </CardBody>
      </Card>
    </>
  )
}

export default CourseInfoTab

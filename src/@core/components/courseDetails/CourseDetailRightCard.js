// ** React Imports
import { useNavigate } from 'react-router-dom'

// ** Third Party
import { Star, Users, Calendar, BookOpen } from 'react-feather'
import { Card, CardBody, Row, Col, Button, Badge, Spinner } from 'reactstrap'

const statusColors = { فعال: 'success', غیرفعال: 'secondary', منقضی: 'danger' }

const formatDate = value => {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatNumber = n => Number(n || 0).toLocaleString('fa-IR')

const InfoRow = ({ icon, label, value }) => (
  <div className='d-flex justify-content-between align-items-center mb-1'>
    <span className='text-muted d-flex align-items-center'>
      {icon}
      <span className={icon ? 'ms-50' : ''}>{label}</span>
    </span>
    <span className='fw-bold'>{value}</span>
  </div>
)

const CourseDetailRightCard = ({ course, isChanging, onToggleActive, onOpenTech, onOpenStatus, onOpenAi }) => {
    const navigate = useNavigate()

  return (
    <Card>
      <CardBody>
        <div className='position-relative mb-2'>
          {course.image ? (
            <img src={course.image} alt={course.title} className='img-fluid rounded w-100' />
          ) : (
            <div className='d-flex justify-content-center py-5 rounded bg-light-primary'>
              <BookOpen size={48} className='text-primary' />
            </div>
          )}
          <Badge color={statusColors[course.status] || 'secondary'} className='position-absolute top-0 start-0 m-1'>
            {course.status}
          </Badge>
        </div>

        <div className='text-center mb-2'>
          <h4 className='mb-25'>{course.title}</h4>
          <span className='text-muted'>{course.teacher}</span>
        </div>

        <Row className='mb-2 g-1'>
          <Col xs='6'>
            <div className='border rounded text-center p-1'>
              <Star size={16} className='text-muted' />
              <small className='d-block text-muted'>امتیاز دوره</small>
              <span className='fw-bold'>{formatNumber(course.rate)}</span>
            </div>
          </Col>
          <Col xs='6'>
            <div className='border rounded text-center p-1'>
              <Users size={16} className='text-muted' />
              <small className='d-block text-muted'>گروه های دوره</small>
              <span className='fw-bold'>{formatNumber(course.groupCount)}</span>
            </div>
          </Col>
        </Row>

        <h6 className='text-muted mb-1'>جزئیات</h6>
        <InfoRow label='وضعیت دوره:' value={course.status} />
        <InfoRow label='هزینه دوره:' value={`${formatNumber(course.price)} تومان`} />
        <InfoRow icon={<Calendar size={14} />} label='زمان شروع دوره:' value={formatDate(course.startTime)} />
        <InfoRow icon={<Calendar size={14} />} label='زمان پایان دوره:' value={formatDate(course.endTime)} />
      </CardBody>

      <CardBody className='border-top'>
        <div className='d-grid gap-1'>
          <Button color='primary' onClick={() => navigate(`/courses/Edit/${course.id}`)}>
            ویرایش
          </Button>
          <Button color={course.isActive ? 'danger' : 'success'} disabled={isChanging} onClick={onToggleActive}>
            {isChanging ? <Spinner size='sm' /> : course.isActive ? 'غیر فعال' : 'فعال'}
          </Button>
          <Button color='info' onClick={onOpenTech}>
            تکنولوژی و دسته‌بندی
          </Button>
          <Button color='warning' onClick={onOpenStatus}>
            وضعیت دوره
          </Button>
          <Button color='success' onClick={onOpenAi}>
            تحلیل توسط هوش مصنوعی
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}

export default CourseDetailRightCard

// ** React Imports
import { useParams, useNavigate } from 'react-router-dom'

// ** Third Party Components
import { ArrowRight, BookOpen, Users, Home, Layers } from 'react-feather'
import { Alert, Badge, Button, Card, CardBody, CardTitle, Col, Row, Spinner } from 'reactstrap'
import { useQuery } from '@tanstack/react-query'

// ** Components & Utils
import { getClassRoomDetail, getClassRooms } from '../utility/api/gat-data/GetClassRooms'
import { getErrorMessage } from '../utility/api'
import { shouldRetry } from '../utility/hooks/shouldRetry'

const InfoItem = ({ icon, title, children }) => (
  <Col md='6' className='mb-2'>
    <div className='d-flex align-items-center'>
      <div className='me-1 text-primary'>{icon}</div>
      <div>
        <small className='text-muted d-block'>{title}</small>
        <span className='fw-bold'>{children}</span>
      </div>
    </div>
  </Col>
)

const ClassRoomDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const classRoomDetail = useQuery({
    queryKey: ['classroomDetail', id],
    queryFn: ({ signal }) => getClassRoomDetail(id, { signal }),
    retry: shouldRetry
  })
  const raw = classRoomDetail?.data?.data
  const detailData = raw?.data ?? raw

  const classRoomsList = useQuery({
    queryKey: ['classrooms'],
    queryFn: ({ signal }) => getClassRooms({ signal }),
    retry: shouldRetry
  })
  const rawList = classRoomsList?.data?.data
  const allClassRooms = Array.isArray(rawList) ? rawList : rawList?.data ?? []
  const listItem = allClassRooms.find(c => String(c.id) === String(id))

  const hasDetail = detailData && typeof detailData === 'object'
  const classRoom = hasDetail || listItem ? { ...(hasDetail ? detailData : {}), ...(listItem ?? {}) } : null

  const building = classRoom?.building ?? {}
  const buildingName = building.buildingName ?? classRoom?.buildingName
  const floor = building.floor ?? classRoom?.floor
  const isActive = Boolean(building.active ?? classRoom?.active ?? classRoom?.isActive)

  const renderContent = () => {
    if (!classRoom && (classRoomDetail?.isPending || classRoomsList?.isPending)) {
      return (
        <div className='text-center py-5'>
          <Spinner color='primary' />
        </div>
      )
    }

    if (!classRoom) {
      return (
        <Alert color='danger' className='p-1 d-flex align-items-center justify-content-between'>
          <span>
            {classRoomDetail?.isError ? getErrorMessage(classRoomDetail.error) : 'اطلاعات کلاس از سرور دریافت نشد'}
          </span>
          <Button size='sm' color='danger' outline onClick={() => {
              classRoomDetail.refetch()
              classRoomsList.refetch()
            }}>
            تلاش دوباره
          </Button>
        </Alert>
      )
    }

    return (
      <Card>
        <CardBody>
          <div className='d-flex align-items-center justify-content-between mb-2'>
            <CardTitle tag='h3' className='mb-0'>
              {classRoom.classRoomName}
            </CardTitle>
            <Badge color={isActive ? 'light-success' : 'light-secondary'} pill>
              {isActive ? 'فعال' : 'غیرفعال'}
            </Badge>
          </div>

          <Row>
            <InfoItem icon={<BookOpen size={20} />} title='نام کلاس'>
              {classRoom.classRoomName || '-'}
            </InfoItem>
            <InfoItem icon={<Users size={20} />} title='ظرفیت'>
              {classRoom.capacity ? `${classRoom.capacity} نفر` : '-'}
            </InfoItem>
            <InfoItem icon={<Home size={20} />} title='ساختمان'>
              {buildingName || '-'}
            </InfoItem>
            <InfoItem icon={<Layers size={20} />} title='طبقه'>
              {floor ? `طبقه ${floor}` : '-'}
            </InfoItem>
          </Row>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className='classroom-detail' data-classroom-id={id}>
      <div className='d-flex justify-content-end mb-2'>
        <Button color='primary' outline onClick={() => navigate('/classrooms')} className='d-flex align-items-center'>
          <ArrowRight size={16} />
          <span className='ms-50'>بازگشت</span>
        </Button>
      </div>

      {renderContent()}
    </div>
  )
}

export default ClassRoomDetail
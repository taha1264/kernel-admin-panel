// ** Third Party Components
import classnames from 'classnames'
import { Eye, MessageSquare, Clock, Heart, Star } from 'react-feather'

// ** Custom Components
import Avatar from '@components/avatar'

// ** Reactstrap Imports
import { Card, CardBody, CardText, Row, Col, CardHeader, CardTitle } from 'reactstrap'

const StatsCard = ({ cols, newsDetailData }) => {
  const newsDetailDataCount = newsDetailData?._count

  const data = [
    {
      title: newsDetailDataCount?.newsView ?? 0,
      subtitle: 'بازدید ها',
      color: 'light-primary',
      icon: <Eye size={24} />
    },
    {
      title: newsDetailDataCount?.newsComment ?? 0,
      subtitle: 'نظرات ثبت شده',
      color: 'light-info',
      icon: <MessageSquare size={24} />
    },
    {
      title: `${newsDetailData?.newsRate?.avg ?? 0} از ${newsDetailData?.newsRate?.count ?? 0} رای`,
      subtitle: 'امتیاز',
      color: 'light-success',
      icon: <Star size={24} />
    },
    {
      title: newsDetailDataCount?.newsFavorite ?? 0,
      subtitle: 'علاقه مندی ها',
      color: 'light-danger',
      icon: <Heart size={24} />
    }
  ]

  const renderData = () => {
    return data.map((item, index) => {
      const colMargin = Object.keys(cols)
      const margin = index === 2 ? 'sm' : colMargin[0]
      return (
        <Col
          key={index}
          {...cols}
          className={classnames({
            [`mb-2 mb-${margin}-0`]: index !== data.length - 1
          })}
        >
          <div className='d-flex align-items-center'>
            <Avatar color={item.color} icon={item.icon} className='me-2' />
            <div className='my-auto'>
              <h4 className='fw-bolder mb-0'>{item.title}</h4>
              <CardText className='font-small-3 mb-0'>{item.subtitle}</CardText>
            </div>
          </div>
        </Col>
      )
    })
  }

  return (
    <Card className='card-statistics'>
      <CardHeader>
        <CardTitle tag='h4'>یه نگاه کلی به آمار</CardTitle>
        {/* <CardText className='card-text font-small-2 me-25 mb-0'>Updated 1 month ago</CardText> */}
      </CardHeader>
      <CardBody className='statistics-body'>
        <Row>{renderData()}</Row>
      </CardBody>
    </Card>
  )
}

export default StatsCard

import { CardText, Col, Row, CardBody } from 'reactstrap'
import StatsCard from './StatsCard'
import LikesChart from './LikesDonutChart'
import CardAction from '@components/card-actions'
import CourseDescription from '../courseDetails/CourseDescription'

const Details = ({ newsDetailData }) => {
  return (
    <div>
      <Col>
        <Row>
          <Col>
            {/* statics */}
            <Col>
              <Col lg='12' sm='12'>
                <StatsCard cols={{ md: '3', sm: '6', xs: '12' }} newsDetailData={newsDetailData} />
              </Col>
            </Col>

            {/* users like */}
            <Col md='12' sm='12'>
              <LikesChart newsDetailData={newsDetailData?._count} />
            </Col>

            {/* describe */}
            <Col md='12' sm='12'>
              <CardAction title='محتوا' actions='collapse'>
                <CardBody className='pt-0'>
                  <CardText>
                    <CourseDescription value={newsDetailData?.describe} />
                  </CardText>
                </CardBody>
              </CardAction>
            </Col>
          </Col>
        </Row>
      </Col>
    </div>
  )
}

export default Details

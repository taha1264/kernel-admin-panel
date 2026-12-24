import Chart from 'react-apexcharts'

// ** Reactstrap Imports
import { Row, Col, Card, CardBody, CardText, CardTitle, CardHeader } from 'reactstrap'

const SupportTracker = props => {
  const options = {
      plotOptions: {
        radialBar: {
          size: 150,
          offsetY: 20,
          startAngle: -150,
          endAngle: 150,
          hollow: {
            size: '65%'
          },
          track: {
            background: '#ccc',
            strokeWidth: '100%'
          },
          dataLabels: {
            name: {
              offsetY: -5,
              fontFamily: 'Montserrat',
              fontSize: '1rem'
            },
            value: {
              offsetY: 15,
              fontFamily: 'Montserrat',
              fontSize: '1.714rem'
            }
          }
        }
      },
      colors: [props.danger],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'dark',
          type: 'horizontal',
          shadeIntensity: 0.5,
          gradientToColors: [props.primary],
          inverseColors: true,
          opacityFrom: 1,
          opacityTo: 1,
          stops: [0, 100]
        }
      },
      stroke: {
        dashArray: 8
      },
      labels: ['درصد تایید']
    },
    series = [props.reportData?.reserveAcceptPercent ?? 0]

  return props.reportData !== null ? (
    <Card>
      <CardHeader className='pb-0'>
        <CardTitle className='mb-1 font-large-1' tag='h4'>
          وضعیت رزرو ها
        </CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-column justify-content-between'>
        <Row>
          <Col sm='2' className='d-flex flex-column flex-wrap text-center'>
            <h1 className='font-large-2 fw-bolder mt-2 mb-0'>{props.reportData?.allReserve ?? 0}</h1>
            <CardText> کل رزرو ها </CardText>
          </Col>
          <Col sm='10' className='d-flex justify-content-center'>
            <Chart options={options} series={series} type='radialBar' height={325} id='support-tracker-card' />
          </Col>
        </Row>
        <div className='d-flex justify-content-between mt-1'>
          <div className='text-center'>
            <CardText className='mb-50'> در انتظار </CardText>
            <span className='font-large-1 fw-bold'>
              {props.reportData?.allReserve - props.reportData?.allReserveAccept ?? 0}
            </span>
          </div>
          <div className='text-center'>
            <CardText className='mb-50'> تایید شده </CardText>
            <span className='font-large-1 fw-bold'>{props.reportData?.allReserveAccept ?? 0}</span>
          </div>
          <div className='text-center'>
            <CardText className='mb-50'> لغو شده </CardText>
            <span className='font-large-1 fw-bold'>{props.reportData?.reserveNotAcceptPercent ?? 0}%</span>
          </div>
        </div>
      </CardBody>
    </Card>
  ) : null
}
export default SupportTracker

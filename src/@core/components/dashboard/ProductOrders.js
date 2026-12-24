// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party Components
import Chart from 'react-apexcharts'
import { Circle } from 'react-feather'

// ** Reactstrap Imports
import { Card, CardBody, CardTitle, CardHeader } from 'reactstrap'

const ProductOrders = props => {
  // ** State
  const [data , setData] = useState({
      activeNews: 0,
      deActiveNews: 0,
  })

  useEffect(() => {
    const news = props.allNewsData

    const activeNewsCount = news?.filter((news) => news?.active == true)
    if (activeNewsCount?.length) {
      setData(prevData => ({ 
        ...prevData, 
        activeNews: activeNewsCount?.length
      }))
    }

    const deActiveNewsCount = news?.filter((news) => news?.active == false)
    if (deActiveNewsCount?.length) {
      setData(prevData => ({ 
        ...prevData, 
        deActiveNews: deActiveNewsCount?.length
      }))
    }

  }, [props.allNewsData])

  const options = {
      labels: ['فعال', 'غیر فعال'],
      plotOptions: {
        radialBar: {
          size: 150,
          hollow: {
            size: '40%'
          },
          track: {
            strokeWidth: '100%',
            margin: 15
          },
          dataLabels: {
            value: {
              fontSize: '1rem',
              colors: '#5e5873',
              fontWeight: '500',
              offsetY: 5
            },
            total: {
              show: true,
              label: 'کل اخبار',
              fontSize: '1.286rem',
              colors: '#5e5873',
              fontWeight: '500',

              formatter() {
                // By default this function returns the average of all series. The below is just an example to show the use of custom formatter function
                return props.allNewsData?.length
              }
            }
          }
        }
      },
      colors: [props.success, props.danger],
      stroke: {
        lineCap: 'round'
      },
      chart: {
        height: 380,
        dropShadow: {
          enabled: true,
          blur: 3,
          left: 1,
          top: 1,
          opacity: 0.1
        }
      }
    },
    series = [data?.activeNews / props.allNewsData?.length * 100, data?.deActiveNews / props.allNewsData?.length * 100]

  return data !== null ? (
    <Card>
      <CardHeader className='justify-content-end align-items-start flex-column'>
        <CardTitle className='mb-1 font-large-1' tag='h4'>وضعیت اخبار</CardTitle>
        <CardTitle tag='h4'> آمار تفکیکی خبر های سایت </CardTitle>
      </CardHeader>
      <CardBody>
        <Chart options={options} series={series} type='radialBar' height={320} />
        <div>
          <div className='d-flex justify-content-between mb-1'>
            <div className='d-flex align-items-center'>
              <Circle size={15} className='text-success' fill="currentColor" />
              <span className='fw-bold ms-75'>فعال </span>
            </div>
            <span>{data.activeNews}</span>
          </div>
          <div className='d-flex justify-content-between mb-1'>
            <div className='d-flex align-items-center'>
              <Circle size={15} className='text-danger' fill="currentColor"/>
              <span className='fw-bold ms-75'>غیر فعال</span>
            </div>
            <span>{data.deActiveNews}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  ) : null
}
export default ProductOrders

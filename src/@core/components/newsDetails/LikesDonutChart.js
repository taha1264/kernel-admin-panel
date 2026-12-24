// ** Third Party Components
import { useMemo, useState } from 'react'
import Chart from 'react-apexcharts'

// ** Reactstrap Imports
import { Card, CardHeader, CardTitle, CardBody, CardSubtitle } from 'reactstrap'

const LikesChart = ({ newsDetailData }) => {
  const data = [
    { counts: newsDetailData?.newsLike ?? 0, label: 'لایک ها' },
    { counts: newsDetailData?.newsDissLike ?? 0, label: 'دیس لایک ها' }
  ]

  const donutColors = ['#4ECDC4', '#FF6B6B']

  const totalTech = useMemo(() => {
    return data?.reduce((total, item) => total + item?.counts, 0) ?? 0
  }, [data])

  // ** Chart Options
  const options = {
    legend: {
      show: true,
      position: 'bottom'
    },
    labels: data?.map(item => item?.label) ?? [],

    colors: donutColors?.map(item => item),
    dataLabels: {
      enabled: true,
      formatter(val) {
        return `${parseInt(val)}%`
      }
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: {
              fontSize: '2rem',
              fontFamily: 'Montserrat'
            },
            value: {
              fontSize: '1rem',
              fontFamily: 'Montserrat',
              formatter(val) {
                return `${parseInt(val)}`
              }
            },
            total: {
              show: true,
              fontSize: '1.5rem',
              label: 'مجموع آرا',
              formatter() {
                return totalTech + 'رای'
              }
            }
          }
        }
      }
    },
    responsive: [
      {
        breakpoint: 992,
        options: {
          chart: {
            height: 380
          },
          legend: {
            position: 'bottom'
          }
        }
      },
      {
        breakpoint: 576,
        options: {
          chart: {
            height: 320
          },
          plotOptions: {
            pie: {
              donut: {
                labels: {
                  show: true,
                  name: {
                    fontSize: '1.5rem'
                  },
                  value: {
                    fontSize: '1rem'
                  },
                  total: {
                    fontSize: '1.5rem'
                  }
                }
              }
            }
          }
        }
      }
    ]
  }

  // ** Chart Series
  const series = data?.map(item => item?.counts) ?? []

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className='mb-1 font-large-1' tag='h4'>
            نمودار تعاملات کاربران
          </CardTitle>
          <CardSubtitle className='text-muted'>نشانگر محبوبیت مقاله میان کاربران</CardSubtitle>
        </div>
      </CardHeader>
      <CardBody>
        <Chart options={options} series={series} type='donut' height={350} />
      </CardBody>
    </Card>
  )
}

export default LikesChart

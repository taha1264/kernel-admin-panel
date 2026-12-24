// ** Third Party Components
import { useMemo } from 'react'
import Chart from 'react-apexcharts'

// ** Reactstrap Imports
import { Card, CardHeader, CardTitle, CardBody, CardSubtitle } from 'reactstrap'
import { GetTechnologyUsedInCourses } from '../../../utility/api/gat-data/GetReport'
import { useQuery } from '@tanstack/react-query'

const ApexRadiarChart = () => {
  const allTeachers = useQuery({
    queryKey: ['technology'],
    queryFn: GetTechnologyUsedInCourses
  })
  const technologyData = allTeachers?.data?.data

  const donutColors = [
    '#FF6B6B',
    '#4ECDC4',
    '#FFD93D',
    '#6C9EFF',
    '#C77DFF',
    '#FF9F1C',
    '#7ED957',
    '#FF70A6',
    '#48BFE3',
    '#B8DE6F',
    '#F28482',
    '#9B8AFB',
    '#F9C74F',
    '#90DBF4',
    '#F7A072',
    '#A3D9A5',
    '#E07BE0',
    '#72EFDD',
    '#F4A261',
    '#A0C4FF'
  ]

  const totalTech = useMemo(() => {
    return technologyData?.reduce((total, item) => total + item?.countUsed, 0) ?? 0
  }, [technologyData])

  // ** Chart Options
  const options = {
    legend: {
      show: true,
      position: 'bottom'
    },
    labels: technologyData?.map(item => item?.techName) ?? [],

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
                return `${parseInt(val)}%`
              }
            },
            total: {
              show: true,
              fontSize: '1.5rem',
              label: 'همه موارد',
              formatter() {
                return totalTech + 'مورد'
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
  const series = technologyData?.map(item => item?.countUsed) ?? []

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className='mb-1 font-large-1' tag='h4'>
            تکنولوژی دوره ها
          </CardTitle>
          <CardSubtitle className='text-muted'> آمار استفاده از فناوری های مختلف </CardSubtitle>
        </div>
      </CardHeader>
      <CardBody>
        <Chart options={options} series={series} type='donut' height={350} />
      </CardBody>
    </Card>
  )
}

export default ApexRadiarChart

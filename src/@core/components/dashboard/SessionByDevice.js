// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party Components
import classnames from 'classnames'
import Chart from 'react-apexcharts'
import * as Icon from 'react-feather'

// ** Reactstrap Imports
import { Card, CardBody, CardTitle, CardHeader } from 'reactstrap'

const SessionByDevice = props => {
  // ** State
  const [data, setData] = useState([
    {
      percent: 0,
      icon: "Circle",
      iconColor: "text-success",
      name: "در حال برگزاری",
    },
    {
      percent: 0,
      icon: "Circle",
      iconColor: "text-danger",
      name: "غیر فعال",
    },
    {
      percent: 0,
      icon: "Circle",
      iconColor: "text-warning",
      name: "منقضی شده",
    },
  ])

  useEffect(() => {
    const handleStatus = (child, statusType) => {
      setData(prevData => {
        const newData = [...prevData]
        newData[child].percent = (statusType?.length / props.coursesData?.length) * 100
        return newData
      })
    }

    const activeCourses = props.coursesData?.filter(course => course.isExpire == false && course.active == true)
    handleStatus(0, activeCourses)

    const inactiveCourses = props.coursesData?.filter(course => course.isExpire == false && course.isActive == false)
    handleStatus(1, inactiveCourses)

    const expiredCourses = props.coursesData?.filter(course => course.isExpire == true)
    handleStatus(2, expiredCourses)
  }, [props.coursesData])

  const options = {
      chart: {
        toolbar: {
          show: false
        }
      },
      labels: data?.map(item => item?.name),
      dataLabels: {
        enabled: false
      },
      plotOptions: {
        pie: {
          startAngle: -10,
          donut: {
            labels: {
              show: true,
              name: {
                offsetY: 15
              },
              value: {
                offsetY: -15,
                formatter(val) {
                  return `${parseInt(val)} %`
                }
              },
              total: {
                show: true,
                offsetY: 15,
                label: 'کل دوره ها',
                formatter() {
                  return props.totalCourses + 'دوره'
                }
              }
            }
          }
        }
      },
      legend: { show: false },
      comparedResult: [2, -3, 8],
      stroke: { width: 0 },
      colors: [props.success, props.danger, props.warning],
    },
    series = data?.map(item => item?.percent) ?? []

  const renderChartInfo = () => {
    return data?.map((item, index) => {
      const IconTag = Icon[item.icon]
      return (
        <div
          key={index}
          className={classnames('d-flex justify-content-between', {
            'mb-1': index !== data?.length - 1
          })}
        >
          <div className='d-flex align-items-center'>
            <IconTag
              size={17}
              className={classnames({
                [item.iconColor]: item.iconColor
              })}
              fill='currentColor'
            />
            <span className='fw-bold ms-75 me-25'>{item.name}</span>
            <span> - {Math.round((item.percent * props.coursesData?.length) / 100)} </span>
          </div>
        </div>
      )
    })
  }

  return data !== null ? (
    <Card>
      <CardHeader className='justify-content-end align-items-start flex-column'>
        <CardTitle className='mb-1 font-large-1' tag='h4'>
          وضعیت دوره ها
        </CardTitle>
        <CardTitle tag='h4'> آمار تفکیکی دوره های سایت </CardTitle>
      </CardHeader>
      <CardBody>
        <Chart className='my-1' options={options} series={series} type='donut' height={300} />
        <div className='d-flex align-items-start justify-content-between'>{renderChartInfo()}</div>
      </CardBody>
    </Card>
  ) : null
}
export default SessionByDevice

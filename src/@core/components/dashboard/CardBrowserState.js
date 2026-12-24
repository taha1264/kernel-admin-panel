// ** Third Party Components
import Chart from 'react-apexcharts'

import * as Icon from 'react-feather'

// ** Reactstrap Imports
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
} from 'reactstrap'

import { useEffect, useState } from 'react'
import classNames from 'classnames'

const CardBrowserState = ({ colors, trackBgColor , allUsersData }) => {
  const [statesArr , setStatesArr] = useState([
    {
      icon: 'User',
      iconColor: 'text-success',
      bgColor: "success",
      title: 'Students',
      value: 0,
      counts: 0,
      chart: {
        type: 'radialBar',
        series: [0],
        height: 30,
        width: 30,
        options: {
          grid: {
            show: false,
            padding: {
              left: -15,
              right: -15,
              top: -12,
              bottom: -15
            }
          },
          colors: [colors.success.main],
          plotOptions: {
            radialBar: {
              hollow: {
                size: '22%'
              },
              track: {
                background: trackBgColor
              },
              dataLabels: {
                showOn: 'always',
                name: {
                  show: false
                },
                value: {
                  show: false
                }
              }
            }
          },
          stroke: {
            lineCap: 'round'
          }
        }
      }
    },
    {
      icon: 'UserCheck',
      iconColor: 'text-warning',
      bgColor: "warning",
      title: 'Teachers',
      value: 0,
      counts: 0,
      chart: {
        type: 'radialBar',
        series: [0],
        height: 30,
        width: 30,
        options: {
          grid: {
            show: false,
            padding: {
              left: -15,
              right: -15,
              top: -12,
              bottom: -15
            }
          },
          colors: [colors.warning.main],
          plotOptions: {
            radialBar: {
              hollow: {
                size: '22%'
              },
              track: {
                background: trackBgColor
              },
              dataLabels: {
                showOn: 'always',
                name: {
                  show: false
                },
                value: {
                  show: false
                }
              }
            }
          },
          stroke: {
            lineCap: 'round'
          }
        }
      }
    },
    {
      icon: 'Shield',
      iconColor: 'text-primary',
      bgColor: "primary",
      title: 'Admins',
      value: 0,
      counts: 0,
      chart: {
        type: 'radialBar',
        series: [0],
        height: 30,
        width: 30,
        options: {
          grid: {
            show: false,
            padding: {
              left: -15,
              right: -15,
              top: -12,
              bottom: -15
            }
          },
          colors: [colors.primary.main],
          plotOptions: {
            radialBar: {
              hollow: {
                size: '22%'
              },
              track: {
                background: trackBgColor
              },
              dataLabels: {
                showOn: 'always',
                name: {
                  show: false
                },
                value: {
                  show: false
                }
              }
            }
          },
          stroke: {
            lineCap: 'round'
          }
        }
      }
    },
    {
      icon: 'Monitor',
      iconColor: 'text-danger',
      bgColor: "danger",
      title: 'Super Admin',
      value: 0,
      counts: 0,
      chart: {
        type: 'radialBar',
        series: [0],
        height: 30,
        width: 30,
        options: {
          grid: {
            show: false,
            padding: {
              left: -15,
              right: -15,
              top: -12,
              bottom: -15
            }
          },
          colors: [colors.danger.main],
          plotOptions: {
            radialBar: {
              hollow: {
                size: '22%'
              },
              track: {
                background: trackBgColor
              },
              dataLabels: {
                showOn: 'always',
                name: {
                  show: false
                },
                value: {
                  show: false
                }
              }
            }
          },
          stroke: {
            lineCap: 'round'
          }
        }
      }
    },
  ])

    useEffect(() => {
  
      const usersData = allUsersData?.listUser

      const rollsCount = usersData?.filter(count => !count.userRoles == "")
  
      const handleRolls = (child , count) => {
        setStatesArr(prevData => {
          const newData = [...prevData]
          newData[child].value = count?.length / rollsCount?.length * 100
          newData[child].counts = count?.length
          newData[child].chart.series = [count?.length / rollsCount?.length * 100]
          return newData
        })
      }
  
      const studentsCount = usersData?.filter((user) => user.userRoles == "student")
      handleRolls(0, studentsCount)
  
      const teacherCount = usersData?.filter((user) => !user.userRoles?.includes("admin") && !user.userRoles?.includes("superadmin") && user.userRoles?.includes("teacher"))
      handleRolls(1, teacherCount)
  
      const adminCount = usersData?.filter((user) => user.userRoles?.includes("admin") && !user.userRoles?.includes("superadmin"))
      handleRolls(2, adminCount)
  
      const superAdminCount = usersData?.filter((user) => user.userRoles?.includes("superadmin"))
      handleRolls(3, superAdminCount)
    }, [allUsersData])


  const renderStates = () => {
    return statesArr.map(state => {

      const IconTag = Icon[state.icon]

      return (
        <div key={state.title} className='browser-states'>
          <div className='d-flex gap-1'>
            <div
              className={`avatar avatar-stats p-50 m-0 ${
                state.bgColor ? `bg-light-${state.bgColor}` : "bg-light-primary"
              }`}
            >
              <IconTag
                size={15}
                className={classNames({
                  [state.iconColor]: state.iconColor
                })}
              />
            </div>
            <h6 className='align-self-center mb-0'>{state.title}</h6>
            <h6 className='align-self-center mb-0'>({Math.round(state.counts)} نفر)</h6>
          </div>
          <div className='d-flex align-items-center'>
            <div className='fw-bold text-body-heading me-1'>{Math.round(state.value)}%</div>
            <Chart
              options={state.chart.options}
              series={state.chart.series}
              type={state.chart.type}
              height={state.chart.height}
              width={state.chart.width}
            />
          </div>
        </div>
      )
    })
  }

  return (
    <Card className='card-browser-states'>
      <CardHeader>
        <div>
          <CardTitle className='mb-1 font-large-1' tag='h4'> نقش های کاربران</CardTitle>
        </div>
      </CardHeader>
      <CardBody >{renderStates()}</CardBody>
    </Card>
  )
}

export default CardBrowserState

import { Col, Row } from 'reactstrap'
import StatsHorizontal from '../@core/components/widgets/stats/StatsHorizontal'
import { UserCheck, DollarSign, Users, BookOpen } from 'react-feather'
import { ThemeColors } from '../utility/context/ThemeColors'
import { useContext, useEffect, useState } from 'react'
import ProductOrders from '../@core/components/dashboard/ProductOrders'
import SessionByDevice from '../@core/components/dashboard/SessionByDevice'
import SupportTracker from '../@core/components/dashboard/SupportTracker'
import CompanyTable from '../@core/components/dashboard/CompanyTable'
import InvoiceList from '../@core/components/dashboard/InvoiceList'
import ApexRadiarChart from '../@core/components/dashboard/ApexDonutChart'
import { getDashboardReport, GetTechnologyUsedInCourses } from '../utility/api/gat-data/GetReport'
import { useQuery } from '@tanstack/react-query'
import { getCoursesAdmin } from '../utility/api/gat-data/GetCourses'
import { getAllUsers } from '../utility/api/gat-data/GetProfile'
import { getAllTeachers } from '../utility/api/gat-data/GetAllTeachers'
import CardBrowserState from '../@core/components/dashboard/CardBrowserState'
import { getNewsFilterPages } from '../utility/api/gat-data/GetNews'
import CardCongratulations from '../@core/components/dashboard/CardCongratulations'
import { useSelector } from 'react-redux'
import rootReducer from '../redux/rootReducer'

const Dashboard = () => {
  const context = useContext(ThemeColors)

  const dashboardReport = useQuery({
    queryKey: ['dashboardReport'],
    queryFn: getDashboardReport
  })
  const dashboardReportData = dashboardReport?.data?.data

  // profile
  const profileDetails = useSelector(state => state?.profileInfo?.profileDetails)

  // users
  const [userRowsOfPage, setUserRowsOfPage] = useState(50)

  const userParams = {
    RowsOfPage: userRowsOfPage ?? undefined
  }

  const allUsers = useQuery({
    queryKey: ['allUsers', userParams],
    queryFn: () => getAllUsers(userParams)
  })
  const allUsersData = allUsers?.data?.data

  useEffect(() => {
    if (!allUsers?.isPending) setUserRowsOfPage(allUsersData?.totalCount)
  }, [allUsersData?.totalCount])

  // courses
  const [rowsOfPage, setRowsOfPage] = useState(50)

  const params = {
    RowsOfPage: rowsOfPage ?? undefined
  }

  const coursesAdmin = useQuery({
    queryKey: ['coursesAdmin', params],
    queryFn: () => getCoursesAdmin(params)
  })
  const coursesData = coursesAdmin?.data?.data?.courseDtos

  useEffect(() => {
    if (!coursesAdmin?.isPending) setRowsOfPage(coursesAdmin?.data?.data?.totalCount)
  }, [coursesAdmin?.data?.data?.totalCount])

  // teachers
  const allTeachers = useQuery({
    queryKey: ['teachers'],
    queryFn: getAllTeachers
  })
  const teachersData = allTeachers?.data?.data

  // techs
  const allTechs = useQuery({
    queryKey: ['technology'],
    queryFn: GetTechnologyUsedInCourses
  })
  const technologyData = allTechs?.data?.data

  // news
  const [newsTotal, setNewsTotal] = useState(100)

  const newsParams = {
    RowsOfPage: newsTotal ? newsTotal : undefined
  }

  const adminNewsList = useQuery({
    queryKey: ['adminNewsList', newsParams],
    queryFn: () => getNewsFilterPages(newsParams)
  })
  const newsData = adminNewsList?.data?.data?.news

  useEffect(() => {
    if (!adminNewsList?.isPending) setNewsTotal(adminNewsList?.data?.data?.totalCount)
  }, [adminNewsList?.data?.data?.totalCount])

  const trackBgColor = '#e9ecef'

  return (
    <div>
      <Row>
        {/* Stats With Icons Horizontal */}
        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<Users size={21} />}
            color='primary'
            stats={
              allUsers?.isPending
                ? 'درحال بارگزاری...'
                : allUsers?.isError
                ? 'خطا در بارگزاری'
                : allUsersData?.totalCount
            }
            statTitle='کل کاربران'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<UserCheck size={21} />}
            color='success'
            stats={
              allTeachers?.isPending
                ? 'درحال بارگزاری...'
                : allTeachers?.isError
                ? 'خطا در بارگزاری'
                : teachersData?.length
            }
            statTitle='تعداد اساتید'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<BookOpen size={21} />}
            color='danger'
            stats={
              dashboardReport?.isPending
                ? 'درحال بارگزاری...'
                : dashboardReport?.isError
                ? 'خطا در بارگزاری'
                : coursesAdmin?.data?.data?.totalCount
            }
            statTitle='کل دوره ها'
          />
        </Col>

        <Col lg='3' sm='6'>
          <StatsHorizontal
            icon={<DollarSign size={21} />}
            color='warning'
            stats={
              dashboardReport?.isPending
                ? 'درحال بارگزاری...'
                : dashboardReport?.isError
                ? 'خطا در بارگزاری'
                : 'تومان' + dashboardReportData?.allPaymentCost
            }
            statTitle='مجموع پرداختی ها'
          />
        </Col>
      </Row>

      <Row>
        <Col lg='12' sm='12'>
          <CardCongratulations profileDetails={profileDetails}/>
        </Col>
      </Row>

      <Col lg='full' sm='12'>
        <Row className='match-height'>
          {/* rolls */}
          <Col md='6' sm='12'>
            <CardBrowserState colors={context.colors} trackBgColor={trackBgColor} allUsersData={allUsersData} />
          </Col>

          {/* reserve status */}
          <Col md='6' sm='12'>
            <SupportTracker
              primary={context.colors.primary.main}
              danger={context.colors.danger.main}
              reportData={dashboardReportData}
            />
          </Col>
        </Row>
      </Col>

      <Col lg='full' sm='12'>
        <Row className='match-height'>
          {/* courses status */}
          <Col md='6' sm='12'>
            <SessionByDevice
              success={context.colors.success.main}
              warning={context.colors.warning.main}
              danger={context.colors.danger.main}
              coursesData={coursesData}
              totalCourses={coursesAdmin?.data?.data?.totalCount}
            />
          </Col>

          {/* news reports */}
          <Col md='6' sm='12'>
            <ProductOrders
              success={context.colors.success.main}
              danger={context.colors.danger.main}
              allNewsData={newsData}
            />
          </Col>
        </Row>
      </Col>

      <Col lg='12' sm='12'>
        <Row className='match-height'>
          {/* techs */}
          <Col md='6' sm='12'>
            <ApexRadiarChart chartData={technologyData} isTech={true} />
          </Col>

          {/* courses list */}
          <Col md='6' sm='12'>
            <CompanyTable coursesData={coursesData} />
          </Col>
        </Row>
      </Col>

      <Col lg='12' sm='12'>
        <Row className='match-height'>
          {/* news list */}
          <Col xs='12'>
            <InvoiceList newsData={newsData} />
          </Col>
        </Row>
      </Col>
    </div>
  )
}

export default Dashboard

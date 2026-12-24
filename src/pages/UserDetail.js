// ** React Imports
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

// ** Third Party
import { User, Briefcase, Bookmark, ArrowRight } from 'react-feather'
import { Alert, Button, Nav, NavItem, NavLink, Spinner } from 'reactstrap'
import { useQuery } from '@tanstack/react-query'

// ** Components & Utils
import UserProfileTab from '../@core/components/userDetails/UserProfileTab'
import UserCoursesTab from '../@core/components/userDetails/UserCoursesTab'
import { getUserDetail } from '../utility/api/gat-data/GetUsers'
import { getErrorMessage } from '../utility/api'
import { shouldRetry } from '../utility/hooks/shouldRetry'

const tabs = [
  { id: 'profile', title: 'مشخصات کاربری', icon: <User size={16} /> },
  { id: 'enrolled', title: 'دوره های ثبت نام شده', icon: <Briefcase size={16} /> },
  { id: 'reserved', title: 'دوره های رزرو شده', icon: <Bookmark size={16} /> }
]

const UserDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')

  const userDetail = useQuery({
    queryKey: ['userDetail', id],
    queryFn: ({ signal }) => getUserDetail(id, { signal }),
    retry: shouldRetry
  })
  const userDetailData = userDetail?.data?.data

  const renderContent = () => {
    if (userDetail?.isPending) {
      return (
        <div className='text-center py-5'>
          <Spinner color='primary' />
        </div>
      )
    }

    if (userDetail?.isError || !userDetailData || typeof userDetailData !== 'object') {
      return (
        <Alert color='danger' className='p-1 d-flex align-items-center justify-content-between'>
          <span>{userDetail?.isError ? getErrorMessage(userDetail.error) : 'اطلاعات کاربر از سرور دریافت نشد'}</span>
          <Button size='sm' color='danger' outline onClick={() => userDetail.refetch()}>
            تلاش دوباره
          </Button>
        </Alert>
      )
    }

    if (activeTab === 'enrolled') {
      return <UserCoursesTab variant='enrolled' items={userDetailData.courses ?? userDetailData.courseStudent ?? []} />
    }
    if (activeTab === 'reserved') {
      return (
        <UserCoursesTab
          variant='reserved'
          items={userDetailData.coursesReseves ?? userDetailData.courseReserve ?? []}
        />
      )
    }
    return <UserProfileTab user={userDetailData} />
  }

  return (
    <div className='user-detail' data-user-id={id}>
      <Nav pills className='mb-2 flex-wrap'>
        {tabs.map(tab => (
          <NavItem key={tab.id}>
            <NavLink
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className='d-flex align-items-center'
            >
              {tab.icon}
              <span className='ms-50'>{tab.title}</span>
            </NavLink>
          </NavItem>
        ))}
        <NavItem className='ms-auto'>
          <NavLink onClick={() => navigate('/users/list')} className='d-flex align-items-center'>
            <ArrowRight size={16} />
            <span className='ms-50'>بازگشت</span>
          </NavLink>
        </NavItem>
      </Nav>

      {renderContent()}
    </div>
  )
}

export default UserDetail

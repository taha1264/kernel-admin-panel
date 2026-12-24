// ** React Imports
import { Link } from 'react-router-dom'
import { logout } from '../../../../utility/Api'

// ** Custom Components
import Avatar from '@components/avatar'

import { useQuery } from '@tanstack/react-query'

// ** Third Party Components
import { User, Mail, CheckSquare, MessageSquare, Settings, CreditCard, HelpCircle, Power } from 'react-feather'

// ** Reactstrap Imports
import { UncontrolledDropdown, DropdownMenu, DropdownToggle, DropdownItem } from 'reactstrap'

import { getProfileInfo } from "../../../../utility/api/gat-data/GetProfile";
import { useEffect } from "react";
import { useDispatch } from 'react-redux'
import { setProfileDetails } from '../../../../redux/profileInfo'

const UserDropdown = () => {

  const dispatch = useDispatch()

  const profileInfo = useQuery({
    queryFn: getProfileInfo,
    queryKey: ['profileInfo']
  })

  const userRoles = localStorage.getItem('userRoles') ?? "";

  useEffect(() => {
    if (!profileInfo?.isPending && profileInfo?.isSuccess) dispatch(setProfileDetails(profileInfo?.data?.data))
  }, [profileInfo?.data])
  

  return (
    <UncontrolledDropdown tag='li' className='dropdown-user nav-item'>
      <DropdownToggle href='/' tag='a' className='nav-link dropdown-user-link' onClick={e => e.preventDefault()}>
        {/* User Name and Status */}
        <div className='user-nav d-sm-flex d-none'>
          <span className='user-name fw-bold'>
            {profileInfo?.data?.data?.fName} {profileInfo?.data?.data?.lName}
          </span>
          <span className='user-status'> {userRoles} </span>
        </div>
        <Avatar img={profileInfo?.data?.data?.currentPictureAddress} imgHeight='40' imgWidth='40' status='online' />
      </DropdownToggle>
      <DropdownMenu end>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <User size={14} className='me-75' />
          <span className='align-middle'>Profile</span>
        </DropdownItem>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <Mail size={14} className='me-75' />
          <span className='align-middle'>Inbox</span>
        </DropdownItem>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <CheckSquare size={14} className='me-75' />
          <span className='align-middle'>Tasks</span>
        </DropdownItem>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <MessageSquare size={14} className='me-75' />
          <span className='align-middle'>Chats</span>
        </DropdownItem>
        <DropdownItem divider />
        <DropdownItem tag={Link} to='/pages/' onClick={e => e.preventDefault()}>
          <Settings size={14} className='me-75' />
          <span className='align-middle'>Settings</span>
        </DropdownItem>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <CreditCard size={14} className='me-75' />
          <span className='align-middle'>Pricing</span>
        </DropdownItem>
        <DropdownItem tag={Link} to='/' onClick={e => e.preventDefault()}>
          <HelpCircle size={14} className='me-75' />
          <span className='align-middle'>FAQ</span>
        </DropdownItem>
        <DropdownItem onClick={logout}>
          <Power size={14} className='me-75' />
          <span className='align-middle'>Logout</span>
        </DropdownItem>
      </DropdownMenu>
    </UncontrolledDropdown>
  )
}

export default UserDropdown

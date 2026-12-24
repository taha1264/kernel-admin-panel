// ** Third Party Components
import PerfectScrollbar from 'react-perfect-scrollbar'
import toast from 'react-hot-toast'
import { Bell } from 'react-feather'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import { Badge, DropdownMenu, DropdownItem, DropdownToggle, UncontrolledDropdown } from 'reactstrap'

// ** Utils
import { getMyNotifications, getUnseenNotifications } from '@src/utility/api/gat-data/GetNotifications'
import { patchSeeNotification } from '@src/utility/api/patch-data/SeeNotification'
import { getErrorMessage } from '@src/utility/api'

const REFETCH_INTERVAL = 3000

const toList = res => {
  const raw = res?.data
  return Array.isArray(raw) ? raw : raw?.notifications ?? raw?.data ?? raw?.result ?? []
}

const formatDate = date => {
  const parsed = new Date(date)
  if (!date || isNaN(parsed.getTime())) return ''

  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tehran'
  }).format(parsed)
}

const NotificationDropdown = () => {
  const queryClient = useQueryClient()

  const unseenQuery = useQuery({
    queryKey: ['unseenNotifications'],
    queryFn: ({ signal }) => getUnseenNotifications({ signal }),
    refetchInterval: REFETCH_INTERVAL
  })

  const allQuery = useQuery({
    queryKey: ['myNotifications'],
    queryFn: ({ signal }) => getMyNotifications({ signal }),
    refetchInterval: REFETCH_INTERVAL
  })

  const seeMutation = useMutation({
    mutationFn: patchSeeNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myNotifications'] })
      queryClient.invalidateQueries({ queryKey: ['unseenNotifications'] })
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const unseenList = toList(unseenQuery.data)
  const allList = toList(allQuery.data)
  const unseenIds = new Set(unseenList.map(item => item.id))
  const unseenCount = unseenList.length

  const handleSee = (id, isSeen) => {
    if (isSeen || seeMutation.isPending) return
    seeMutation.mutate(id)
  }

  const renderNotificationItems = () => {
    if (allQuery.isError) {
      return <p className='text-danger text-center my-2'>{getErrorMessage(allQuery.error)}</p>
    }

    if (allList.length === 0) {
      return <p className='text-center my-2'>نوتیفیکیشنی وجود ندارد</p>
    }

    return (
      <PerfectScrollbar component='li' className='media-list scrollable-container' options={{ wheelPropagation: false }}>
        {allList.map(item => {
          const isSeen = !unseenIds.has(item.id)
          const meetUrl = item.message?.match(/https?:\/\/\S+/)?.[0]
          const text = meetUrl ? item.message.replace(meetUrl, '').trim() : item.message

          return (
            <div key={item.id} className='d-flex list-item align-items-start' onClick={() => handleSee(item.id, isSeen)}>
              <div className='list-item-body flex-grow-1'>
                <p className={`media-heading mb-0 ${isSeen ? '' : 'fw-bolder'}`}>{text}</p>
                {meetUrl && (
                  <a href={meetUrl} target='_blank' rel='noreferrer' className='btn btn-sm btn-primary my-50'>
                    ورود به کلاس
                  </a>
                )}
                <small className='notification-text'>{formatDate(item.createdAt)}</small>
              </div>
            </div>
          )
        })}
      </PerfectScrollbar>
    )
  }

  return (
    <UncontrolledDropdown tag='li' className='dropdown-notification nav-item me-25'>
      <DropdownToggle tag='a' className='nav-link' href='/' onClick={e => e.preventDefault()}>
        <Bell size={21} />
        {unseenCount > 0 && (
          <Badge pill color='danger' className='badge-up'>
            {unseenCount > 9 ? '9+' : unseenCount}
          </Badge>
        )}
      </DropdownToggle>
      <DropdownMenu end tag='ul' className='dropdown-menu-media mt-0'>
        <li className='dropdown-menu-header'>
          <DropdownItem className='d-flex' tag='div' header>
            <h4 className='notification-title mb-0 me-auto'>نوتیفیکیشن‌ها</h4>
            {unseenCount > 0 && (
              <Badge tag='div' color='light-primary' pill>
                {unseenCount} جدید
              </Badge>
            )}
          </DropdownItem>
        </li>
        {renderNotificationItems()}
      </DropdownMenu>
    </UncontrolledDropdown>
  )
}

export default NotificationDropdown
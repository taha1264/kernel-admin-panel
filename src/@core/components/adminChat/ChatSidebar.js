// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import classnames from 'classnames'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { Search, X, MessageSquare } from 'react-feather'

// ** Reactstrap Imports
import { Badge, Input, InputGroup, InputGroupText, Nav, NavItem, NavLink } from 'reactstrap'

// ** Custom Components
import Avatar from '@components/avatar'

const formatTime = value => 
    value ? new Date(value).toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit', hour12: false}) : ''
const UserAvatar = ({ user }) =>
  user.image ? (
    <Avatar img={user.image} imgHeight='42' imgWidth='42' />
  ) : (
    <Avatar color='light-primary' content={user.fullName} initials imgHeight='42' imgWidth='42' />
  )

const ChatSidebar = ({
  chats,
  users,
  loading,
  error,
  creatingUserId,
  activeChatId,
  onSelectChat,
  onStartChat,
  sidebarOpen,
  onCloseSidebar
}) => {
  // States
  const [tab, setTab] = useState('chats') // 'chats' - 'users'
  const [query, setQuery] = useState('')

  const chatUserIds = useMemo(() => new Set(chats.map(c => c.userId)), [chats])
  const q = query.trim().toLowerCase()

  
  const filteredChats = chats.filter(c => (c.user?.fullName || '').toLowerCase().includes(q))
  const filteredUsers = users.filter(
    u => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  )

  const renderChats = () => {
    if (loading) return <li className='no-results show'>در حال برگزاری...</li>
    if (error) return <li className='no-results show text-danger'>{error}</li>
    if (!filteredChats.length) return <li className='no-results show'>گفتگویی پیدا نشد</li>

    return filteredChats.map(chat => {
      const user = chat.user
      const last = chat.messages?.[chat.messages.length - 1]

      return (
        <li
          key={chat.id}
          className={classnames({ active: activeChatId === chat.id })}
          onClick={() => onSelectChat(chat.id)}
        >
          <UserAvatar user={user} />
          <div className='chat-info flex-grow-1'>
            <h4 className='mb-0'>{user.fullName}</h4>
            <p className='card-text text-truncate'>{last ? last.text : user.roles.join(', ') || 'گفتگو را شروع کنید'}</p>
          </div>
          <div className='chat-meta text-nowrap'>
            <small className='float-end mb-25 chat-time ms-25'>{formatTime(last?.time)}</small>
            {chat.unread > 0 && (
              <Badge className='float-end' color='danger' pill>
                {chat.unread}
              </Badge>
            )}
          </div>
        </li>
      )
    })
  }

  const renderUsers = () => {
    if (loading) return <li className='no-results show'>درحال بارگزاری...</li>
    if (!filteredUsers.length) return <li className='no-results show'>کاربری پیدا نشد</li>

    return filteredUsers.map(user => (
      <li key={user.id} onClick={() => onStartChat(user)}>
        <UserAvatar user={user} />
        <div className='chat-info flex-grow-1'>
          <h5 className='mb-0'>{user.fullName}</h5>
          <p className='card-text text-truncate'>{user.roles.join(', ')}</p>
        </div>
        <div className='chat-meta text-nowrap'>
          {chatUserIds.has(user.id) ? (
            <Badge color='light-success' pill>
              گفتگو دارد
            </Badge>
          ) : (
            <Badge color='light-primary' pill>
              {creatingUserId === user.id ? (
                'درحال ساخت...'
              ) : (
                <>
                  <MessageSquare size={11} className='me-25' />
                  شروع گفتگو
                </>
              )}
            </Badge>
          )}
        </div>
      </li>
    ))
  }

  return (
    <div className='sidebar-left'>
      <div className='sidebar'>
        <div className={classnames('sidebar-content', { show: sidebarOpen })}>
          <div className='sidebar-close-icon' onClick={onCloseSidebar}>
            <X size={14} />
          </div>

          <div className='chat-fixed-search'>
            <div className='d-flex align-items-center w-100'>
              <InputGroup className='input-group-merge w-100'>
                <InputGroupText className='round'>
                  <Search className='text-muted' size={14} />
                </InputGroupText>
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={tab === 'chats' ? 'جستجوی گفتگو...' : 'جستجوی کاربر...'}
                />
              </InputGroup>
            </div>
          </div>

          <Nav pills fill className='mx-1 mt-1 mb-50'>
            <NavItem>
              <NavLink active={tab === 'chats'} onClick={() => setTab('chats')} className='cursor-pointer'>
                گفتگوها
              </NavLink>
            </NavItem>
            <NavItem>
              <NavLink active={tab === 'users'} onClick={() => setTab('users')} className='cursor-pointer'>
                کاربران
              </NavLink>
            </NavItem>
          </Nav>

          <PerfectScrollbar className='chat-user-list-wrapper list-group' options={{ wheelPropagation: false, suppressScrollX: true }}>
            <h4 className='chat-list-title'>{tab === 'chats' ? 'گفتگوها' : 'همه‌ی کاربران'}</h4>
            <ul className='chat-users-list chat-list media-list'>{tab === 'chats' ? renderChats() : renderUsers()}</ul>
          </PerfectScrollbar>
        </div>
      </div>
    </div>
  )
}

export default ChatSidebar
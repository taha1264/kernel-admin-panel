// ** React Imports
import { useEffect, useRef, useState } from 'react'

// ** Third Party Components
import classnames from 'classnames'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { Menu, MessageSquare, Send } from 'react-feather'

// ** Reactstrap Imports
import { Button, Form, Input, InputGroup } from 'reactstrap'

// ** Custom Components
import Avatar from '@components/avatar'

const getDate = date => 
    new Date(date).toLocaleDateString('fa-IR',{ year: 'numeric', month: 'long', day: 'numeric' })

const getTime = date =>
    new Date(date).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false })

const groupMessages = (messages = []) => {
  const groups = []


  messages.forEach(m => {
    const last = groups[groups.length - 1]

    if (last && last.fromAdmin === m.fromAdmin) {
      last.messages.push(m)
    } else {
      groups.push({ fromAdmin: m.fromAdmin, messages: [m] })
    }
  })

  return groups
}

const ChatWindow = ({ user, chat, onSend, onOpenSidebar }) => {
  const [msg, setMsg] = useState('')
  const chatArea = useRef(null)

  useEffect(() => {
    if (chatArea.current) chatArea.current.scrollTop = Number.MAX_SAFE_INTEGER
  }, [chat?.messages?.length, chat?.id])

  const handleSend = e => {
    e.preventDefault()
    if (!msg.trim()) return
    onSend(chat.id, msg.trim())
    setMsg('')
  }

  if (!chat || !user) {
    return (
      <div className='chat-app-window'>
        <div className='start-chat-area d-flex flex-column justify-content-center align-items-center h-100'>
          <div className='start-chat-icon mb-1'>
            <MessageSquare style={{ height: '100px', width: '100px' }} />
          </div>
          <h4 className='sidebar-toggle start-chat-text' onClick={onOpenSidebar}>
            یک گفتگو انتخاب کنید یا از تب کاربران گفتگوی جدید بسازید
          </h4>
        </div>
      </div>
    )
  }

  const ChatWrapper = chat.messages.length ? PerfectScrollbar : 'div'

  return (
    <div className='chat-app-window'>
      <div className='active-chat d-flex flex-column'>
        <div className='chat-navbar'>
          <header className='chat-header'>
            <div className='d-flex align-items-center'>
              <button type='button' className='btn btn-flat-secondary btn-icon d-lg-none me-1' onClick={onOpenSidebar}>
                <Menu size={20} />
              </button>
              {user.image ? (
                <Avatar img={user.image} imgHeight='36' imgWidth='36' className='avatar-border m-0 me-1' />
              ) : (
                <Avatar
                  color='light-primary'
                  content={user.fullName}
                  initials
                  imgHeight='36'
                  imgWidth='36'
                  className='avatar-border m-0 me-1'
                />
              )}
              <div>
                <h3 className='mb-0'>{user.fullName}</h3>
                <h6 className='text-muted'>{user.roles.join(', ') || user.email}</h6>
              </div>
            </div>
          </header>
        </div>

        <ChatWrapper
            {...(chat.messages.length ? { containerRef: el => (chatArea.current = el) } : {})}
            className='user-chats'
            options={{ wheelPropagation: false }}
        >
          {chat.messages.length > 0 ? (
            <div className='chats'>
              {groupMessages(chat.messages).map((group, index) => (
                <div key={index} className={classnames('chat', { 'chat-left': !group.fromAdmin })}>
                  {!group.fromAdmin && (
                    <div className='chat-avatar'>
                      {user.image ? (
                        <Avatar img={user.image} imgHeight='36' imgWidth='36' className='box-shadow-1' />
                      ) : (
                        <Avatar
                          color='light-primary'
                          content={user.fullName}
                          initials
                          imgHeight='36'
                          imgWidth='36'
                          className='box-shadow-1'
                        />
                      )}
                    </div>
                  )}

                  <div className='chat-body'>
                    {group.messages.map(m => (
                      <div key={m.id} className='chat-content'>
                        <p>{m.text}</p>
                        <small className='d-block opacity-75'>
                          {getDate(m.time)} - {getTime(m.time)}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className='start-chat-area d-flex flex-column justify-content-center align-items-center h-100'>
              <div className='start-chat-icon mb-1'>
                <MessageSquare style={{ height: '100px', width: '100px' }} />
              </div>
              <h4 className='start-chat-text'>با {user.fullName} گفتگو را شروع کنید</h4>
            </div>
          )}
        </ChatWrapper>

        <Form className='chat-app-form' onSubmit={handleSend}>
          <InputGroup className='input-group-merge me-1 form-send-message'>
            <Input value={msg} onChange={e => setMsg(e.target.value)} placeholder='پیام خود را وارد کنید' />
          </InputGroup>
          <Button className='send' color='primary' type='submit'>
            <Send size={18} />
          </Button>
        </Form>
      </div>
    </div>
  )
}

export default ChatWindow
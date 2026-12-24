// ** React Imports
import ReactDOM from 'react-dom'
import { useState, useEffect, useRef } from 'react'

// ** Custom Components
import Avatar from '@components/avatar'

// ** Third Party Components
import classnames from 'classnames'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { MessageSquare, Send, Check } from 'react-feather'

// ** Reactstrap Imports
import { Form, Input, Button, InputGroup, Spinner, ListGroup, ListGroupItem } from 'reactstrap'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { postSendMessageSupporter } from '../../../utility/api/post-data/Tickets'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { getUserDetail } from '../../../utility/api/gat-data/GetUsers'
import { shouldRetry } from '../../../utility/hooks/shouldRetry'
import { getAutoComplete } from '../../../utility/api/gat-data/GetTicket'
import { patchSeenMessage } from '../../../utility/api/patch-data/PatchTickets'

const ChatLog = props => {
  const navigate = useNavigate()

  // ** Props & Store
  const { ticketData } = props
  const ticketMessages = ticketData?.ticketMessages || []

  const queryClient = useQueryClient()

  // ** Refs & Dispatch
  const chatArea = useRef(null)

  // get user
  const userDetail = useQuery({
    queryKey: ['userDetail', ticketData?.userId],
    queryFn: ({ signal }) => getUserDetail(ticketData?.userId, { signal }),
    retry: shouldRetry,
    enabled: ticketData?.userId ? true : false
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
  }

  // ** State
  const [msg, setMsg] = useState('')

  const autoComplete = useQuery({
    queryKey: ['autoComplete', msg],
    queryFn: () => getAutoComplete(msg.trim().split(/\s+/).pop()),
    enabled: msg.trim().split(/\s+/).pop().length > 0
  })
  const autoCompleteData = autoComplete?.data?.data

  // ** Scroll to chat bottom
  const scrollToBottom = () => {
    const chatContainer = ReactDOM.findDOMNode(chatArea.current)
    chatContainer.scrollTop = Number.MAX_SAFE_INTEGER
  }

  // ** If user chat is not empty scrollToBottom
  useEffect(() => {
    const selectedUserLen = Object.keys(ticketMessages).length

    if (selectedUserLen) {
      scrollToBottom()
    }
  }, [ticketMessages])

  const seenMessage = useMutation({
    mutationFn: patchSeenMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['tickets']
      })
    },
    onError: error => {
      toast.error(error.message)
    },
    retry: false
  })

  useEffect(() => {
    ticketMessages?.forEach(msg => {
      if (msg.IsSeen === false && msg.isSupport === false) {
        seenMessage.mutate(msg.id)
      }
    })
  }, [ticketMessages])

  // ** Formats chat data based on sender
  const formattedChatData = () => {
    const chatLog = ticketMessages || []

    const formattedChatLog = []

    let msgGroup = null

    chatLog.forEach(msg => {
      if (msgGroup?.isSupport === msg.isSupport) {
        msgGroup.messages.push({
          msg: msg.text,
          time: msg.insertDate
        })
      } else {
        if (msgGroup) formattedChatLog.push(msgGroup)

        msgGroup = {
          isSupport: msg.isSupport,
          userId: msg.userId,
          IsSeen: msg.IsSeen,
          messages: [
            {
              msg: msg.text,
              time: msg.insertDate
            }
          ]
        }
      }
    })

    if (msgGroup) formattedChatLog.push(msgGroup)

    return formattedChatLog
  }

  // ** handles user data
  const handleAvatarClick = obj => {
    navigate(`/users/detail/${obj}`)
  }

  // handle date and time
  const getDate = date =>
    new Date(date).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      numberingSystem: 'latn'
    })

  const getTime = date =>
    new Date(date).toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      numberingSystem: 'latn'
    })

  // ** Renders user chat
  const renderChats = () => {
    return formattedChatData().map((item, index) => {
      return (
        <div
          key={index}
          className={classnames('chat', {
            'chat-left': !item.isSupport
          })}
        >
          {!item.isSupport && (
            <div>
              <div className='chat-avatar'>
                <Avatar
                  imgWidth={36}
                  imgHeight={36}
                  className='box-shadow-1 cursor-pointer'
                  onClick={() => handleAvatarClick(item.userId)}
                  img={userDetailData?.currentPictureAddress ?? ''}
                />
              </div>
            </div>
          )}

          <div className='chat-body'>
            {item.messages.map((chat, index) => (
              <div key={chat.msg} className='chat-content'>
                <p style={{ marginBottom: '2px' }}>{chat.msg}</p>
                <div className='d-flex justify-content-between'>
                  <div className='d-block'>
                    <div>{ticketData && getDate(chat.time)}</div>
                    <div>{ticketData && getTime(chat.time)}</div>
                  </div>
                  {item.isSupport && (
                    <div className='d-flex align-items-end'>
                      <Check size={18} style={{ marginLeft: '-10px' }} />
                      {item.IsSeen && <Check size={18} style={{ marginLeft: '-10px' }} />}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    })
  }

  const sendMessageSupporter = useMutation({
    mutationFn: postSendMessageSupporter,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['ticketDetails']
      })
    },
    onError: error => toast.error(error)
  })

  // ** Sends New Msg
  const handleSendMsg = e => {
    e.preventDefault()
    if (msg.trim().length) {
      sendMessageSupporter.mutate({ text: msg, ticketId: ticketData.id })
      setMsg('')
    }
  }

  // ** ChatWrapper tag based on chat's length
  const ChatWrapper = ticketMessages?.length && Object.keys(ticketMessages).length ? PerfectScrollbar : 'div'

  return (
    <div className='chat-app-window'>
      {ticketMessages && (
        <div className={classnames('active-chat d-flex flex-column')}>
          <div className='chat-navbar'>
            <header className='chat-header'>
              <div className='d-flex align-items-center'>
                {!userDetail?.isPending ? (
                  <Avatar
                    imgHeight='36'
                    imgWidth='36'
                    img={userDetailData?.currentPictureAddress ?? ''}
                    className='avatar-border user-profile-toggle m-0 me-1'
                    onClick={() => handleAvatarClick(ticketData.userId)}
                  />
                ) : (
                  renderContent()
                )}
                <h6 className='mb-0'>
                  {userDetailData?.fName} {userDetailData?.lName}
                </h6>
              </div>
            </header>
          </div>

          <ChatWrapper ref={chatArea} className='user-chats' options={{ wheelPropagation: false }}>
            <div className='d-flex flex-column justify-content-center align-items-center h-10 ticket-text-bg'>
              <div className=' mb-1'>
                <h4 className='start-chat-text'>{ticketData?.problem}</h4>
              </div>
              <h4 className='start-chat-text'>{ticketData?.describe}</h4>
            </div>
            {ticketMessages.length > 0 ? (
              <div className='chats'>{renderChats()}</div>
            ) : (
              <div className='start-chat-area d-flex flex-column justify-content-center align-items-center h-100'>
                <div className='start-chat-icon mb-1'>
                  <MessageSquare style={{ height: '100px', width: '100px' }} />
                </div>
                <h4 className='start-chat-text text-large-3'>فعلا هیچ پیامی ندارید</h4>
              </div>
            )}
          </ChatWrapper>

          <Form className='chat-app-form' onSubmit={e => handleSendMsg(e)}>
            <InputGroup className='input-group-merge me-1 form-send-message'>
              <Input
                value={msg}
                disabled={ticketData?.isDone}
                onChange={e => setMsg(e.target.value)}
                placeholder={ticketData?.isDone ? 'این تیکت بسته شده است' : 'پیام خود را وارد کنید'}
              />
              {autoCompleteData?.length > 0 && (
                <ListGroup className='position-absolute bottom-100 w-100 mb-1 shadow'>
                  {autoCompleteData.map((item, index) => (
                    <ListGroupItem
                      key={index}
                      tag='button'
                      type='button'
                      action
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => {
                        const words = msg.split(' ')
                        words[words.length - 1] = item.text
                        setMsg(words.join(' ') + ' ')
                      }}
                    >
                      {item.text}
                    </ListGroupItem>
                  ))}
                </ListGroup>
              )}
            </InputGroup>
            <Button disabled={sendMessageSupporter?.isPending || ticketData?.isDone} className='send' color='primary'>
              {!sendMessageSupporter?.isPending ? <Send size={18} /> : <Spinner size={18} />}
            </Button>
          </Form>
        </div>
      )}
    </div>
  )
}

export default ChatLog

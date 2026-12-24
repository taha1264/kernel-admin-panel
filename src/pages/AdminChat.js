// ** React Imports
import { Fragment, useEffect, useMemo, useState } from 'react'

// ** Third Party Components
import classnames from 'classnames'
import toast from 'react-hot-toast'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Components & Utils
import ChatSidebar from '../@core/components/adminChat/ChatSidebar'
import ChatWindow from '../@core/components/adminChat/ChatWindow'
import { getGroupNameForUser, mapGroupsToChats, mapUser, toList } from '../@core/components/adminChat/chatUtils'
import { getUsersList } from '../utility/api/gat-data/GetUsers'
import { getMyGroups } from '../utility/api/gat-data/GetGroups'
import { postAddGroup } from '../utility/api/post/AddGroup'
import { getErrorMessage } from '../utility/api'
import { shouldRetry } from '../utility/hooks/shouldRetry'

// ** Styles
import '@styles/base/pages/app-chat.scss'
import '@styles/base/pages/app-chat-list.scss'
// import '../@core/components/adminChat/adminChat.scss'

const GROUPS_KEY = ['groups', 'mine']

const MESSAGE_HISTORY_KEY = 'adminChat:messageHistory'
const loadMessageHistory = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(MESSAGE_HISTORY_KEY))
    return Array.isArray(saved) ? saved : []
  }
  catch {
    return []
  }
}

const AdminChat = () => {
  // States
  const [activeChatId, setActiveChatId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [creatingUserId, setCreatingUserId] = useState(null)
  const [messageHistory, setMessageHistory] = useState(loadMessageHistory)

  const queryClient = useQueryClient()

  useEffect(() => {
    try {
      localStorage.setItem(MESSAGE_HISTORY_KEY, JSON.stringify(messageHistory))
    } 
    catch{}
  }, [messageHistory])

  // Data: users
  const usersParams = { PageNumber: 1, RowsOfPage: 100, SortingCol: 'DESC', SortType: 'InsertDate' }
  const usersQuery = useQuery({
    queryKey: ['users', 'chat', usersParams],
    queryFn: ({ signal }) => getUsersList(usersParams, { signal }),
    placeholderData: keepPreviousData,
    retry: shouldRetry,
    refetchOnWindowFocus: false
  })
  const users = useMemo(() => (usersQuery.data?.data?.listUser ?? []).map(mapUser), [usersQuery.data])
  const usersById = useMemo(() => Object.fromEntries(users.map(u => [u.id, u])), [users])

  // Data: groups => chats
  const groupsQuery = useQuery({
    queryKey: GROUPS_KEY,
    queryFn: ({ signal }) => getMyGroups({ signal }),
    placeholderData: keepPreviousData,
    retry: false,
    refetchOnWindowFocus: false
  })
  const chats = useMemo(
    () =>
      mapGroupsToChats(toList(groupsQuery.data), usersById).map(c => ({
        ...c,
        messages: messageHistory.filter(m => m.chatId === c.id)
      })),
    [groupsQuery.data, usersById, messageHistory]
  )

  const activeChat = chats.find(c => c.id === activeChatId) || null

  // Mutations
  const createGroup = useMutation({
    mutationFn: postAddGroup,
    onError: error => toast.error(getErrorMessage(error)),
    onSettled: () => setCreatingUserId(null)
  })

  // Handlers
  const selectChat = id => {
    setActiveChatId(id)
    setSidebarOpen(false)
  }

  const startChat = user => {
    const existing = chats.find(c => c.userId === user.id)
    if (existing) return selectChat(existing.id)
    if (createGroup.isPending) return

    setCreatingUserId(user.id)
    createGroup.mutate(
      { name: getGroupNameForUser(user) },
      {
        onSuccess: async () => {
          toast.success('گفتگوی جدید ساخته شد')
          await queryClient.refetchQueries({ queryKey: GROUPS_KEY })
          const fresh = mapGroupsToChats(toList(queryClient.getQueryData(GROUPS_KEY)), usersById)
          const created = fresh.find(c => c.userId === user.id)
          if (created) selectChat(created.id)
        }
      }
    )
  }

  const sendMessage = (chatId, text) => {
    const message = { id: Date.now() ,chatId, fromAdmin: true, text, time: new Date().toISOString() }
    setMessageHistory([...messageHistory, message])
  }

  return (
    <Fragment>
      <div className='chat-application'>
        <div className='content-area-wrapper'>
          <ChatSidebar
            chats={chats}
            users={users}
            loading={usersQuery.isPending || groupsQuery.isPending}
            error={groupsQuery.isError ? getErrorMessage(groupsQuery.error) : null}
            creatingUserId={creatingUserId}
            activeChatId={activeChatId}
            onSelectChat={selectChat}
            onStartChat={startChat}
            sidebarOpen={sidebarOpen}
            onCloseSidebar={() => setSidebarOpen(false)}
          />

          <div className='content-right'>
            <div className='content-wrapper'>
              <div className='content-body'>
                <div
                  className={classnames('body-content-overlay', { show: sidebarOpen })}
                  onClick={() => setSidebarOpen(false)}
                />
                <ChatWindow
                  user={activeChat?.user ?? null}
                  chat={activeChat}
                  onSend={sendMessage}
                  onOpenSidebar={() => setSidebarOpen(true)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default AdminChat
import { Fragment, useState } from 'react'
import Chat from '../@core/components/tickets/Chat'
import { useParams } from 'react-router-dom'
import { getTicketDetails } from '../utility/api/gat-data/GetTicket'
import { useQuery } from '@tanstack/react-query'

import '@styles/base/pages/app-chat.scss'
import '@styles/base/pages/app-chat-list.scss'
import { Spinner } from 'reactstrap'

const TicketsDetails = () => {
  const params = useParams()
  const ticketId = params.ticketId

  const ticketDetails = useQuery({
    queryKey: ['ticketDetails', ticketId],
    queryFn: () => getTicketDetails(ticketId),
    enabled: ticketId ? true : false,
    retry: false
  })
  const ticketData = ticketDetails?.data?.data

  return (
    <Fragment>
      <div className='content-wrapper'>
        <div className='content-body'>
          {ticketDetails.isPending ? (
            <div className='d-flex flex-column justify-content-center align-items-center h-10 ticket-text-bg'>
              <Spinner className='start-chat-text' style={{ width: '100px', height: '100px' }} />
            </div>
          ) : ticketData ? (
            <Chat
              ticketData={ticketData}
            />
          ) : ticketDetails?.isError ? (
            ticketDetails?.error?.message
          ) : (
            <h4 className='sidebar-toggle start-chat-text'>شما به این صفحه دسترسی ندارید</h4>
          )}
        </div>
      </div>
    </Fragment>
  )
}

export default TicketsDetails

// ** React Imports
import { Fragment, useState } from 'react'

// ** Reactstrap Imports
import { Row, Col, TabContent, TabPane } from 'reactstrap'

// ** Styles
import '@styles/react/libs/flatpickr/flatpickr.scss'
import '@styles/react/pages/page-account-settings.scss'

import Tabs from '../@core/components/newsDetails/Tabs'

import Details from '../@core/components/newsDetails/Details'
import NewsDetailRightCard from '../@core/components/newsDetails/NewsDetailRightCard'
import { getNewsWithId } from '../utility/api/gat-data/GetNews'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import NewsComments from '../@core/components/newsDetails/NewsComments'

const NewsDetail = () => {
  const params = useParams()

  // ** States
  const [activeTab, setActiveTab] = useState('1')

  const [data] = useState(true)

  const toggleTab = tab => {
    setActiveTab(tab)
  }

  const newsId = params.id

  const newsDetail = useQuery({
    queryKey: ['newsDetail', newsId],
    queryFn: () => getNewsWithId(newsId)
  })
  const newsDetailData = newsDetail?.data?.data?.detailsNewsDto

  return (
    <Fragment>
      {data !== null ? (
        <Row>
          <Col lg='4' md='6' sm='12'>
            <NewsDetailRightCard newsDetailData={newsDetailData} isPending={newsDetail?.isPending} />
          </Col>
          <Col lg='8' md='10' sm='12'>
            <Tabs className='mb-2' activeTab={activeTab} toggleTab={toggleTab} />

            <TabContent activeTab={activeTab}>
              <TabPane tabId='1'>
                <Details newsDetailData={newsDetailData} />
              </TabPane>
              <TabPane tabId='2'>
                <NewsComments />
              </TabPane>
            </TabContent>
          </Col>
        </Row>
      ) : null}
    </Fragment>
  )
}

export default NewsDetail

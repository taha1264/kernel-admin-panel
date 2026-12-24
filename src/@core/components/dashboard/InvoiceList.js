// ** Table Columns
import { columns } from './columns'

// ** Third Party Components
import DataTable from 'react-data-table-component'

// ** Reactstrap Imports
import { Card, CardTitle } from 'reactstrap'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'

const InvoiceList = ({newsData}) => {

  const newsFilter = newsData?.sort((newsA , newsB) => newsB?.currentView - newsA?.currentView)

  const dataToRender = () => {

    if (newsFilter?.length > 0) {
      return newsFilter?.slice(0, 7)
    } else if (newsFilter?.length === 0) {
      return []
    } else {
      return newsFilter?.slice(0, 7)
    }
  }

  return (
    <div className='invoice-list-wrapper'>
      <Card>
        <div className='invoice-list-dataTable react-dataTable'>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            {' '}
            مقالات پریازدید{' '}
          </CardTitle>
          <DataTable
            noHeader
            columns={columns}
            responsive={true}
            data={dataToRender()}
            className='react-dataTable'
            defaultSortField='invoiceId'
          />
        </div>
      </Card>
    </div>
  )
}

export default InvoiceList

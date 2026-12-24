// ** Reactstrap Imports
import { Badge } from 'reactstrap'

const formatDate = value =>
  value ? new Date(value).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'

export const getColumns = () => [
  {
    name: 'عنوان تکلیف',
    minWidth: '180px',
    sortable: true,
    selector: row => row.hwTitle,
    cell: row => <span className='fw-bold text-truncate'>{row.hwTitle}</span>
  },
  {
    name: 'توضیح تکلیف',
    minWidth: '260px',
    wrap: true,
    selector: row => row.hwDescribe,
    cell: row => row.hwDescribe || '-'
  },
  {
    name: 'گروه',
    minWidth: '150px',
    sortable: true,
    selector: row => row.groupName,
    cell: row => (
      <Badge color='light-primary' pill>
        {row.groupName || '-'}
      </Badge>
    )
  },
  {
    name: 'تاریخ ثبت',
    minWidth: '150px',
    sortable: true,
    selector: row => row.homeWorkDate,
    cell: row => formatDate(row.homeWorkDate)
  }
]
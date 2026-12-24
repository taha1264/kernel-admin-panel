// ** Third Party Components
import { Edit, Eye } from 'react-feather'

// ** Custom Components
import Avatar from '@components/avatar'

const isValidImage = url => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url)

export const getColumns = (onEdit, onView) => [
  {
    name: 'آیکون',
    minWidth: '90px',
    cell: row =>
      isValidImage(row.iconAddress) ? (
        <Avatar img={row.iconAddress} imgHeight='32' imgWidth='32' />
      ) : (
        <Avatar color='light-primary' content={row.techName || '-'} initials />
      )
  },
  {
    name: 'نام تکنولوژی',
    minWidth: '180px',
    sortable: true,
    selector: row => row.techName,
    cell: row => <span className='fw-bold text-truncate'>{row.techName}</span>
  },
  {
    name: 'توضیحات',
    minWidth: '280px',
    selector: row => row.describe,
    cell: row => <span className='text-muted text-truncate'>{row.describe || '-'}</span>
  },
  {
    name: 'عملیات',
    minWidth: '100px',
    cell: row => (
      <div className='d-flex align-items-center'>
        <Eye size={16} className='me-1 cursor-pointer' onClick={() => onView(row)} />
        <Edit size={16} className='cursor-pointer' onClick={() => onEdit(row)} />
      </div>
    )
  }
]
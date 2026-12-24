// ** Third Party Components
import { Eye, Shield } from 'react-feather'

// ** Reactstrap Imports
import { Badge } from 'reactstrap'

// ** Custom Components
import Avatar from '@components/avatar'

const isValidImage = url => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url)

const getFullName = row => `${row.fName ?? row.fname ?? ''} ${row.lName ?? row.lname ?? ''}`.trim()

const getImage = row => [row.pictureAddress, row.currentPictureAddress].find(isValidImage) || null

const roleNames = (roles = []) =>
  (Array.isArray(roles) ? roles : [])
    .map(r => (typeof r === 'string' ? r : r?.roleName ?? r?.name ?? ''))
    .filter(Boolean)
    .join(', ')

const formatDate = value =>
  value ? new Date(value).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'

export const getColumns = (onAccessClick, navigate) => [
  {
    name: 'کاربر',
    minWidth: '170px',
    selector: row => getFullName(row),
    cell: row => (
      <div className='d-flex align-items-center'>
        {getImage(row) ? (
          <Avatar img={getImage(row)} imgHeight='32' imgWidth='32' />
        ) : (
          <Avatar color='light-primary' content={getFullName(row)} initials />
        )}
        <span className='fw-bold ms-1 text-truncate'>{getFullName(row)}</span>
      </div>
    )
  },
  {
    name: 'نقش',
    minWidth: '170px',
    selector: row => roleNames(row.roles),
    cell: row => <span className='text-primary text-truncate'>{roleNames(row.roles)}</span>
  },
  {
    name: 'ایمیل',
    minWidth: '190px',
    selector: row => row.gmail,
    cell: row => <span className='text-muted'>{row.gmail}</span>
  },
  {
    name: 'تاریخ ثبت حساب',
    minWidth: '130px',
    selector: row => row.insertDate,
    cell: row => formatDate(row.insertDate)
  },
  {
    name: 'وضعیت',
    minWidth: '90px',
    cell: row => (
      <Badge color={row.active !== false ? 'light-success' : 'light-secondary'} pill>
        {row.active !== false ? 'فعال' : 'غیرفعال'}
      </Badge>
    )
  },
  {
    name: 'حذف',
    minWidth: '100px',
    cell: row => (
      <Badge color={row.isDelete === true ? 'light-danger' : 'light-secondary'} pill>
        {row.isDelete === true ? 'حذف شده' : 'حذف نشده'}
      </Badge>
    )
  },
  {
    name: 'عملیات',
    minWidth: '110px',
    cell: row => (
      <div className='d-flex align-items-center'>
        <Eye size={16} className='me-1 cursor-pointer' onClick={() => navigate(`/users/detail/${row.id}`)} />
        <Shield size={16} className='cursor-pointer' onClick={() => onAccessClick(row)} />
      </div>
    )
  }
]

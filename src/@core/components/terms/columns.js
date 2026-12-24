// ** Reactstrap Imports
import { Badge, DropdownItem, DropdownMenu, DropdownToggle, UncontrolledDropdown } from 'reactstrap'

// ** Third Party Components
import { Edit, MoreVertical } from 'react-feather'

export const formatDate = date =>
  date ? new Date(date).toLocaleDateString('fa-IR', { year: 'numeric', month: 'numeric', day: 'numeric' }) : '-'

export const getColumns = onEdit => [
  {
    name: 'نام ترم',
    minWidth: '180px',
    sortable: true,
    selector: row => row.termName,
    cell: row => <span className='fw-bold text-truncate'>{row.termName}</span>
  },
  {
    name: 'تاریخ شروع',
    minWidth: '130px',
    sortable: true,
    selector: row => row.startDate,
    cell: row => formatDate(row.startDate)
  },
  {
    name: 'تاریخ پایان',
    minWidth: '130px',
    sortable: true,
    selector: row => row.endDate,
    cell: row => formatDate(row.endDate)
  },
  {
    name: 'وضعیت',
    minWidth: '110px',
    selector: row => row.expire,
    cell: row => (
      <Badge color={row.expire ? 'light-danger' : 'light-success'} pill>
        {row.expire ? 'منقضی' : 'فعال'}
      </Badge>
    )
  },
  {
    name: 'عملیات',
    minWidth: '100px',
    cell: row => (
      <UncontrolledDropdown>
        <DropdownToggle tag='span' className='cursor-pointer'>
          <MoreVertical size={16} />
        </DropdownToggle>
        <DropdownMenu end>
          <DropdownItem className='w-100' onClick={() => onEdit(row)}>
            <Edit size={14} className='me-50' />
            <span className='align-middle'>ویرایش</span>
          </DropdownItem>
        </DropdownMenu>
      </UncontrolledDropdown>
    )
  }
]

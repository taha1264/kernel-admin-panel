// ** Reactstrap Imports
import { DropdownItem, DropdownMenu, DropdownToggle, UncontrolledDropdown } from 'reactstrap'

// ** Third Party Components
import { Edit, MoreVertical } from 'react-feather'

export const getColumns = onEdit => [
  {
    name: 'نام وضعیت',
    minWidth: '180px',
    sortable: true,
    selector: row => row.statusName,
    cell: row => <span className='fw-bold text-truncate'>{row.statusName}</span>
  },
  {
    name: 'شماره وضعیت',
    minWidth: '130px',
    sortable: true,
    selector: row => row.statusNumber,
    cell: row => row.statusNumber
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
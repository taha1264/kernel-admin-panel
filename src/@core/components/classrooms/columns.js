// ** Reactstrap Imports
import { Badge } from 'reactstrap'

// ** Third Party Components
import { Edit, Eye } from 'react-feather'

export const getColumns = (onEdit, navigate) => [
  {
    name: 'نام کلاس',
    minWidth: '180px',
    sortable: true,
    selector: row => row.classRoomName,
    cell: row => <span className='fw-bold text-truncate'>{row.classRoomName}</span>
  },
  {
    name: 'ظرفیت',
    minWidth: '110px',
    sortable: true,
    selector: row => row.capacity,
    cell: row => `${row.capacity} نفر`
  },
  {
    name: 'ساختمان',
    minWidth: '160px',
    sortable: true,
    selector: row => row.building?.buildingName,
    cell: row => row.building?.buildingName || '-'
  },
  {
    name: 'طبقه',
    minWidth: '100px',
    sortable: true,
    selector: row => row.building?.floor,
    cell: row => (row.building?.floor ? `طبقه ${row.building.floor}` : '-')
  },
  {
    name: 'وضعیت',
    minWidth: '110px',
    selector: row => row.building?.active,
    cell: row => (
      <Badge color={row.building?.active ? 'light-success' : 'light-secondary'} pill>
        {row.building?.active ? 'فعال' : 'غیرفعال'}
      </Badge>
    )
  },
  {
    name: 'عملیات',
    minWidth: '100px',
    cell: row => (
      <div className='d-flex align-items-center'>
        <Eye size={16} className='me-1 cursor-pointer' onClick={() => navigate(`/classrooms/detail/${row.id}`)} />
        <Edit size={16} className='cursor-pointer' onClick={() => onEdit(row)} />
      </div>
    )
  }
]
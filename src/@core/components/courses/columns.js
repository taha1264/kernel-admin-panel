// ** React Imports
import { Link } from 'react-router-dom'

// ** Third Party Components
import { Eye, Edit, Power, MoreVertical } from 'react-feather'

// ** Reactstrap Imports
import {
  Badge,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  UncontrolledDropdown,
  UncontrolledTooltip
} from 'reactstrap'

// ** Custom Components
import Avatar from '@components/avatar'

const statusColors = {
  فعال: 'light-success',
  غیرفعال: 'light-secondary',
  منقضی: 'light-danger'
}

const isValidImage = url => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url)

const getImage = row => [row.imageAddress, row.tumbImageAddress].find(isValidImage) || null

const shorten = (text = '', maxLength = 40) =>
  text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text

export const formatDate = date =>
  date ? new Date(date).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'

export const getCourseStatus = row => {
  if (row.isExpire) return 'منقضی'
  if (!row.active) return 'غیرفعال'
  return 'فعال'
}

export const getColumns = onToggleActive => [
  {
    name: 'عنوان دوره',
    minWidth: '280px',
    selector: row => row.title,
    cell: row => (
      <div className='d-flex align-items-center w-100' style={{ overflow: 'hidden' }}>
        {getImage(row) ? (
          <Avatar img={getImage(row)} imgHeight='32' imgWidth='32' />
        ) : (
          <Avatar color='light-primary' content={row.title} initials />
        )}
        <div className='d-flex flex-column ms-1' style={{ minWidth: 0, flex: 1 }}>
          <h6 className='mb-0 text-truncate text-primary'>{row.title}</h6>
          <small className='text-truncate text-muted mb-0 d-block'>{shorten(row.miniDescribe)}</small>
        </div>
      </div>
    )
  },
  {
    name: 'استاد',
    minWidth: '140px',
    selector: row => row.fullName,
    cell: row => <span className='text-primary text-truncate'>{row.fullName}</span>
  },
  {
    name: 'هزینه دوره',
    minWidth: '140px',
    sortable: true,
    sortField: 'cost',
    selector: row => row.cost,
    cell: row => `${Number(row.cost).toLocaleString('fa-IR')} تومان`
  },
  {
    name: 'تاریخ شروع',
    minWidth: '130px',
    sortable: true,
    sortField: 'startTime',
    selector: row => row.startTime,
    cell: row => formatDate(row.startTime)
  },
  {
    name: 'وضعیت دوره',
    minWidth: '120px',
    selector: row => getCourseStatus(row),
    cell: row => (
      <Badge color={statusColors[getCourseStatus(row)]} pill>
        {getCourseStatus(row)}
      </Badge>
    )
  },
  {
    name: 'عملیات',
    minWidth: '110px',
    cell: row => (
      <div className='column-action d-flex align-items-center'>
        <Link to={`/courses/Detail/${row.courseId}`} id={`course-view-${row.courseId}`}>
          <Eye size={17} className='mx-1' />
        </Link>
        <UncontrolledTooltip placement='top' target={`course-view-${row.courseId}`}>
          جزئیات دوره
        </UncontrolledTooltip>
        <UncontrolledDropdown>
          <DropdownToggle tag='span'>
            <MoreVertical size={17} className='cursor-pointer' />
          </DropdownToggle>
          <DropdownMenu end>
            <DropdownItem tag={Link} to={`/courses/Edit/${row.courseId}`} className='w-100'>
              <Edit size={14} className='me-50' />
              <span className='align-middle'>ویرایش</span>
            </DropdownItem>
            <DropdownItem className='w-100' onClick={() => onToggleActive(row)}>
              <Power size={14} className='me-50' />
              <span className='align-middle'>{row.active ? 'غیرفعال کردن' : 'فعال کردن'}</span>
            </DropdownItem>
          </DropdownMenu>
        </UncontrolledDropdown>
      </div>
    )
  }
]

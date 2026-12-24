// ** React Imports
import { Link } from 'react-router-dom'

// ** Third Party Components
import { Eye, FileText, Check, Send, MoreVertical } from 'react-feather'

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

const shorten = (text = '', maxLength = 60) =>
  text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text

export const getCommentStatus = row => (row.accepted ? 'تایید شده' : 'در انتظار تایید')

export const getColumns = ({ onDetail, onAccept, onReply }) => [
  {
    name: 'نویسنده',
    minWidth: '200px',
    selector: row => row.author,
    cell: row => (
      <div className='d-flex align-items-center'>
        <Avatar color='light-primary' content={row.author} initials />
        <div className='d-flex flex-column ms-1'>
          <h6 className='mb-0 text-primary'>{row.author}</h6>
          {row.teacher && <small className='text-muted'>استاد: {row.teacher}</small>}
        </div>
      </div>
    )
  },
  {
    name: 'عنوان دیدگاه',
    minWidth: '180px',
    selector: row => row.title,
    cell: row => <span className='fw-bold text-truncate'>{row.title}</span>
  },
  {
    name: 'متن دیدگاه',
    minWidth: '280px',
    selector: row => row.text,
    cell: row => <span className='text-muted'>{shorten(row.text)}</span>
  },
  {
    name: 'وضعیت',
    minWidth: '130px',
    selector: row => getCommentStatus(row),
    cell: row => (
      <Badge pill color={row.accepted ? 'light-success' : 'light-secondary'}>
        {getCommentStatus(row)}
      </Badge>
    )
  },
  {
    name: 'عملیات',
    minWidth: '110px',
    cell: row => (
      <div className='column-action d-flex align-items-center'>
        <Link to={`/courses/Detail/${row.courseId}`} id={`comment-course-${row.id}`}>
          <Eye size={17} className='mx-1' />
        </Link>
        <UncontrolledTooltip placement='top' target={`comment-course-${row.id}`}>
          مشاهده دوره
        </UncontrolledTooltip>

        <UncontrolledDropdown>
          <DropdownToggle tag='span'>
            <MoreVertical size={17} className='cursor-pointer' />
          </DropdownToggle>
          <DropdownMenu end>
            <DropdownItem className='w-100' onClick={() => onDetail(row)}>
              <FileText size={14} className='me-50' />
              <span className='align-middle'>جزئیات دیدگاه</span>
            </DropdownItem>
            {!row.accepted && (
              <DropdownItem className='w-100' onClick={() => onAccept(row)}>
                <Check size={14} className='me-50' />
                <span className='align-middle'>تایید دیدگاه</span>
              </DropdownItem>
            )}
            <DropdownItem className='w-100' onClick={() => onReply(row)}>
              <Send size={14} className='me-50' />
              <span className='align-middle'>پاسخ</span>
            </DropdownItem>
          </DropdownMenu>
        </UncontrolledDropdown>
      </div>
    )
  }
]

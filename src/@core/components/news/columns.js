// ** React Imports
import { Fragment, useEffect } from 'react'
import { Link } from 'react-router-dom'

// ** Custom Components
import Avatar from '@components/avatar'

// ** Store & Actions
// import { store } from '@store/store'
// import { deleteInvoice } from '../store'

// ** Reactstrap Imports
import {
  Badge,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  UncontrolledTooltip,
  UncontrolledDropdown
} from 'reactstrap'

// ** Third Party Components
import {
  Eye,
  Send,
  Edit,
  Copy,
  Save,
  Info,
  Trash,
  PieChart,
  Download,
  TrendingUp,
  CheckCircle,
  MoreVertical,
  ArrowDownCircle
} from 'react-feather'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { putActiveAndDeActiveNews } from '../../../utility/api/put/ActiveDeActiveNews'
import toast from 'react-hot-toast'

const ActiveDeActiveNews = ({ row }) => {
  return row?.active ? (
    <Badge color='light-success' pill>
      فعال
    </Badge>
  ) : (
    <Badge color='light-danger' pill>
      غیرفعال
    </Badge>
  )
}

// ** renders client column
const renderClient = row => {
  const stateNum = Math.floor(Math.random() * 6),
    states = ['light-success', 'light-danger', 'light-warning', 'light-info', 'light-primary', 'light-secondary'],
    color = states[stateNum]

  if (row?.currentImageAddress?.length) {
    return <Avatar className='me-50' img={row?.currentImageAddress} width='32' height='32' />
  } else {
    return <Avatar color={color} className='me-50' content={row?.title ? row?.title : 'هیچکس'} initials />
  }
}

// ** Table columns
export const columns = [
  {
    name: 'مقاله',
    sortable: true,
    width: '330px',
    sortField: 'title',
    // selector: row => row.client.name,
    cell: row => {
      const name = row?.title ? row?.title : 'هیچکس',
        miniDescribe = row?.miniDescribe ? row?.miniDescribe : 'هیچی'
      return (
        <div className='d-flex justify-content-left align-items-center'>
          {renderClient(row)}
          <div className='d-flex flex-column text-truncate' style={{ width: '250px' }}>
            <h6 className='user-name text-truncate mb-0'>{name}</h6>
            <small className='text-truncate text-muted mb-0'>{miniDescribe}</small>
          </div>
        </div>
      )
    }
  },
  {
    name: 'دسته بندی',
    sortable: true,
    width: '250px',
    sortField: 'newsCatregoryName',
    // selector: row => row.total,
    cell: row => <span>{row?.newsCatregoryName}</span>
  },
  {
    sortable: true,
    width: '250px',
    name: 'بازدید',
    sortField: 'currentView',
    cell: row => row?.currentView
    // selector: row => row.dueDate
  },
  {
    sortable: true,
    name: 'وضعیت',
    minWidth: '200px',
    sortField: 'active',
    // selector: row => row.balance,
    cell: row => {
      return <ActiveDeActiveNews row={row} />
    }
  },
  {
    name: 'Action',
    minWidth: '110px',
    cell: row => (
      <div className='column-action d-flex align-items-center'>
        <Link to={`/news/newsList/${row.id}`} id={`pw-tooltip-${row.id}`}>
          <Eye size={17} className='mx-1' />
        </Link>
        <UncontrolledTooltip placement='top' target={`pw-tooltip-${row.id}`}>
          جزییات مقاله
        </UncontrolledTooltip>
        <UncontrolledDropdown>
          <DropdownToggle tag='span'>
            <MoreVertical size={17} className='cursor-pointer' />
          </DropdownToggle>
          <DropdownMenu end>
            <DropdownItem tag={Link} to={`/news/newsAdd?NewsId=${row.id}`} className='w-100'>
              <Edit size={14} className='me-50' />
              <span className='align-middle'>ویرایش</span>
            </DropdownItem>
            <DropdownItem
              tag='a'
              href='/'
              className='w-100'
              onClick={e => {
                e.preventDefault()
                // store.dispatch(deleteInvoice(row.id))
              }}
            >
              <Trash size={14} className='me-50' />
              <span className='align-middle'>حذف</span>
            </DropdownItem>
          </DropdownMenu>
        </UncontrolledDropdown>
      </div>
    )
  }
]

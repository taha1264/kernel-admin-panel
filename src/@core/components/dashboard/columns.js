// ** React Imports
import { Link } from 'react-router-dom'

// ** Custom Components
import Avatar from '@components/avatar'

// ** Reactstrap Imports
import { Badge } from 'reactstrap'

// ** Third Party Components
import { Eye, Info } from 'react-feather'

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
    name: 'عنوان مقاله',
    minWidth: '500px',
    // selector: row => row.title,
    cell: row => (
      <div className='text-truncate font-weight-bold font-medium-1'>
        {renderClient(row)}
        {row?.title}
      </div>
    )
  },
  {
    name: 'دسته بندی',
    minWidth: '250px',
    // selector: row => row.client.writer,
    cell: row => {
      const writer = row?.addUserFullName ?? 'Johnny',
        category = row?.newsCatregoryName ?? 'نمیدونم'
      return (
        <div className='d-flex justify-content-left align-items-center'>
          <div className='d-flex flex-column'>
            <h6 className='user-name text-truncate mb-0'>{writer}</h6>
            <small className='text-truncate text-muted mb-0'>{category}</small>
          </div>
        </div>
      )
    }
  },
  {
    name: 'تعداد بازدید',
    minWidth: '200px',
    // selector: row => row.view,
    cell: row => (
      <span>
        <Eye size={17} className='mx-1' />
        {row?.currentView || 0}
      </span>
    )
  },
  {
    minWidth: '150px',
    name: 'وضعیت',
    cell: row =>
      row?.active ? (
        <Badge color='light-success' pill>
          فعال
        </Badge>
      ) : (
        <Badge color='light-danger' pill>
          غیرفعال
        </Badge>
      )
    // selector: row => row.newsStatus
  },
  {
    name: 'مشاهده جزییات',
    minWidth: '100px',
    cell: row => (
      <div className='column-action d-flex align-items-center'>
        <Link to={`/news/newsList/${row?.id}`} id={`pw-tooltip-${row?.id}`}>
          <Info size={17} className='mx-1' />
        </Link>
      </div>
    )
  }
]

// ** Reactstrap Imports
import { Table, Card, CardTitle, Badge } from 'reactstrap'

import { Link } from 'react-router-dom'

const CompanyTable = ({ coursesData }) => {
  const colorsArr = {
    Technology: 'light-primary',
    Grocery: 'light-success',
    Fashion: 'light-warning'
  }

  const renderData = () => {
    const sortedCourses =
      coursesData &&
      [...coursesData]?.sort((courseA, courseB) => new Date(courseB?.lastUpdate) - new Date(courseA?.lastUpdate))

    return sortedCourses?.slice(0, 7)?.map(col => {
      return (
        <tr key={col?.courseId}>
          <td>
            <div className='d-flex align-items-center gap-1 w-fit'>
              <Link to={`/courses/Detail/${col?.courseId}`} className='avatar'>
                <div className='avatar-content'>
                  <img src={col?.imageAddress} alt={col?.title} style={{ width: '100%', height: '100%' }} />
                </div>
              </Link>
              <div className='w-fit'>
                <div
                  title={col?.title}
                  className='fw-bolder text-truncate text-overflow-dotted'
                  style={{ width: '100px' }}
                >
                  {col?.title}
                </div>
              </div>
            </div>
          </td>
          <td>
            <div className='d-flex align-items-center w-60 text-truncate' style={{ width: '80px' }}>
              <span title={col?.fullName}>{col?.fullName}</span>
            </div>
          </td>
          <td className='text-nowrap'>
            <div className='d-flex flex-column'>
              <span
                dir='ltr'
                title={col?.cost + 'تومان'}
                className='fw-bolder mb-25 w-60 text-truncate'
                style={{ width: '80px' }}
              >
                تومان{col?.cost}
              </span>
            </div>
          </td>
          <td className='text-nowrap'>
            {col?.active ? (
              <Badge color='light-success' pill>
                فعال
              </Badge>
            ) : (
              <Badge color='light-danger' pill>
                غیرفعال
              </Badge>
            )}
          </td>
        </tr>
      )
    })
  }

  return (
    <Card className='card-company-table'>
      <CardTitle className='m-2 font-large-1' tag='h1'>
        {' '}
        جدید ترین دوره ها{' '}
      </CardTitle>
      <Table responsive>
        <thead>
          <tr className='text-nowrap'>
            <th> نام دوره </th>
            <th> مدرس دوره </th>
            <th> قیمت(تومان) </th>
            <th> وضعیت ها </th>
          </tr>
        </thead>
        <tbody>{renderData()}</tbody>
      </Table>
    </Card>
  )
}

export default CompanyTable

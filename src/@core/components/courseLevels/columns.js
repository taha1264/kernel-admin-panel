export const getColumns = () => [
  {
    name: 'نام سطح',
    minWidth: '220px',
    sortable: true,
    selector: row => row.levelName,
    cell: row => <span className='fw-bold text-truncate'>{row.levelName}</span>
  },
  {
    name: 'شناسه',
    minWidth: '100px',
    sortable: true,
    selector: row => row.id,
    cell: row => row.id
  }
]
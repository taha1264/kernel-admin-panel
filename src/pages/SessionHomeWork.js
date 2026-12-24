// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Components
import DataTable from 'react-data-table-component'
import toast from 'react-hot-toast'
import { ChevronDown, Search, Trash2 } from 'react-feather'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// ** Reactstrap Imports
import {
  Button,
  Input,
  Row,
  Col,
  Card,
  CardTitle,
  Form,
  Modal,
  ModalBody,
  ModalHeader,
  Spinner,
  Table,
  UncontrolledTooltip
} from 'reactstrap'

// ** Components & Utils
import HomeWorkForm from '../@core/components/sessionHomeWork/HomeWorkForm'
import SessionFileForm from '../@core/components/sessionHomeWork/SessionFileForm'
import { getColumns } from '../@core/components/sessionHomeWork/columns'
import { getSessionHomeWork, getSessionDetail } from '../utility/api/gat-data/GetSessionHomeWork'
import { postAddSessionHomeWork } from '../utility/api/post/AddSessionHomeWork'
import { postAddSessionFile } from '../utility/api/post/AddSessionFile'
import { deleteSessionFile } from '../utility/api/delete/DeleteSessionFile'
import { getErrorMessage } from '../utility/api'

// ** Styles
import '@styles/react/apps/app-invoice.scss'
import '@styles/react/libs/tables/react-dataTable-component.scss'

const formatDate = value =>
  value ? new Date(value).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'

const SessionHomeWork = () => {
  // States
  const [searchValue, setSearchValue] = useState('')
  const [activeSessionId, setActiveSessionId] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const queryClient = useQueryClient()

  // Data
  const homeWorkList = useQuery({
    queryKey: ['session-homework', activeSessionId],
    queryFn: ({ signal }) => getSessionHomeWork(activeSessionId, { signal }),
    enabled: !!activeSessionId
  })
  const rawHomeWorks = homeWorkList?.data?.data
  const homeWorksData = Array.isArray(rawHomeWorks) ? rawHomeWorks : rawHomeWorks?.data ?? []

  const sessionDetail = useQuery({
    queryKey: ['session-detail', activeSessionId],
    queryFn: ({ signal }) => getSessionDetail(activeSessionId, { signal }),
    enabled: !!activeSessionId
  })
  const sessionFiles = sessionDetail?.data?.data?.sessionFileDtos ?? []

  // Mutations
  const refreshLists = message => {
    toast.success(message)
    queryClient.invalidateQueries({ queryKey: ['session-homework'] })
    queryClient.invalidateQueries({ queryKey: ['session-detail'] })
  }

  const addHomeWork = useMutation({
    mutationFn: postAddSessionHomeWork,
    onSuccess: () => refreshLists('تکلیف جدید ثبت شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const addFile = useMutation({
    mutationFn: postAddSessionFile,
    onSuccess: () => refreshLists('فایل جلسه آپلود شد'),
    onError: error => toast.error(getErrorMessage(error))
  })

  const removeFile = useMutation({
    mutationFn: deleteSessionFile,
    onSuccess: () => {
      refreshLists('فایل حذف شد')
      setDeleteTarget(null)
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  // Handlers
  const handleAddHomeWork = (values, clearForm) => {
    addHomeWork.mutate(
      {
        sessionId: values.sessionId.trim(),
        hwTitle: values.hwTitle.trim(),
        hwDescribe: values.hwDescribe.trim()
      },
      { onSuccess: () => clearForm() }
    )
  }

  const handleAddFile = (values, clearForm) => {
    addFile.mutate({ sessionId: values.sessionId.trim(), files: values.files }, { onSuccess: () => clearForm() })
  }

  const handleSearch = e => {
    e.preventDefault()
    setActiveSessionId(searchValue.trim())
  }

  const columns = useMemo(() => getColumns(), [])

  return (
    <div className='invoice-list-wrapper'>
      <Row>
        <Col lg='6'>
          <HomeWorkForm onSubmit={handleAddHomeWork} loading={addHomeWork.isPending} />
        </Col>
        <Col lg='6'>
          <SessionFileForm onSubmit={handleAddFile} loading={addFile.isPending} />
        </Col>
      </Row>

      <Card>
        <CardTitle className='m-2 font-large-1' tag='h1'>
          لیست تکالیف
        </CardTitle>
        <Form onSubmit={handleSearch} className='d-flex align-items-center mx-2 mb-2'>
          <Input
            id='search-session'
            className='me-1'
            style={{ maxWidth: 320 }}
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            placeholder='شناسه جلسه...'
          />
          <Button type='submit' color='primary' disabled={!searchValue.trim()}>
            <Search size={14} className='me-50' />
            نمایش
          </Button>
        </Form>

        <div className='invoice-list-dataTable react-dataTable'>
          <DataTable
            noHeader
            columns={columns}
            responsive={true}
            data={homeWorksData}
            sortIcon={<ChevronDown />}
            className='react-dataTable'
            noDataComponent={
              <div className='p-3'>
                {!activeSessionId
                  ? 'شناسه جلسه را وارد کنید و نمایش را بزنید'
                  : homeWorkList?.isError
                  ? getErrorMessage(homeWorkList.error)
                  : 'تکلیفی پیدا نشد'}
              </div>
            }
          />
          {homeWorkList?.isLoading && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </div>
      </Card>

      {activeSessionId && (
        <Card>
          <CardTitle className='m-2 font-large-1' tag='h1'>
            فایل های جلسه {sessionDetail?.data?.data?.sessionTitle}
          </CardTitle>
          <Table responsive className='mb-0'>
            <thead>
              <tr>
                <th>فایل</th>
                <th>تاریخ ثبت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {sessionFiles.map(file => (
                <tr key={file.id}>
                  <td>
                    <a href={file.fileAddress} target='_blank' rel='noreferrer'>
                      {file.fileName}
                    </a>
                  </td>
                  <td>{formatDate(file.insertDate)}</td>
                  <td>
                    <span id={`delete-file-${file.id}`} className='cursor-pointer' onClick={() => setDeleteTarget(file)}>
                      <Trash2 size={16} />
                    </span>
                    <UncontrolledTooltip target={`delete-file-${file.id}`}>حذف</UncontrolledTooltip>
                  </td>
                </tr>
              ))}
              {!sessionDetail?.isLoading && sessionFiles.length === 0 && (
                <tr>
                  <td colSpan={3} className='text-center p-3'>
                    {sessionDetail?.isError ? getErrorMessage(sessionDetail.error) : 'فایلی پیدا نشد'}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
          {sessionDetail?.isLoading && (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              درحال بارگزاری
              <Spinner type='grow' color='primary' />
            </div>
          )}
        </Card>
      )}

      <Modal isOpen={!!deleteTarget} toggle={() => setDeleteTarget(null)} centered dir='rtl'>
        <ModalHeader toggle={() => setDeleteTarget(null)}>حذف فایل</ModalHeader>
        <ModalBody>
          <p>آیا از حذف این فایل مطمئن هستید؟</p>
          <div className='d-flex justify-content-between mt-2'>
            <Button color='danger' disabled={removeFile.isPending} onClick={() => removeFile.mutate(deleteTarget.id)}>
              {removeFile.isPending && <Spinner size='sm' className='me-50' />}
              حذف
            </Button>
            <Button color='secondary' outline onClick={() => setDeleteTarget(null)} disabled={removeFile.isPending}>
              انصراف
            </Button>
          </div>
        </ModalBody>
      </Modal>
    </div>
  )
}

export default SessionHomeWork
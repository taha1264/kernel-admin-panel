// ** React Imports
import { useState } from 'react'

// ** Third Party
import Select from 'react-select'
import toast from 'react-hot-toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Label, Spinner, Alert } from 'reactstrap'

// ** Utils
import { selectThemeColors } from '@utils'
import { assertOk, getErrorMessage } from '../../../utility/api'
import { getCreateCourse } from '../../../utility/api/gat-data/GetCreateCourse'
import { putUpdateCourseStatus } from '../../../utility/api/put/UpdateCourseStatus'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'

const CourseStatusModal = ({ isOpen, toggle, courseId, currentStatusId }) => {
  const queryClient = useQueryClient()
  const [pickedId, setPickedId] = useState(null)

  const createInfo = useQuery({
    queryKey: ['courseCreateInfo'],
    queryFn: ({ signal }) => getCreateCourse({ signal }),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000
  })
  const options = (createInfo?.data?.data?.statusDtos ?? []).map(s => ({ value: s.id, label: s.statusName }))

  const updateStatus = useMutation({
    mutationFn: async variables => {
      const { data } = await putUpdateCourseStatus(variables)
      return assertOk(data, 'تغییر وضعیت دوره انجام نشد')
    },
    onSuccess: result => {
      toast.success(result?.message || 'وضعیت دوره تغییر کرد')
      queryClient.invalidateQueries({ queryKey: ['courseDetail', courseId] })
      queryClient.invalidateQueries({ queryKey: ['coursesAdmin'] })
      handleClose()
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const selectedId = pickedId ?? currentStatusId
  const selectedOption = options.find(o => o.value === selectedId) || null
  const isChanged = pickedId !== null && pickedId !== currentStatusId

  function handleClose() {
    setPickedId(null)
    toggle()
  }

  const handleSubmit = () => updateStatus.mutate({ courseId, statusId: pickedId })

  return (
    <Modal isOpen={isOpen} toggle={handleClose} centered>
      <ModalHeader toggle={handleClose}>وضعیت دوره</ModalHeader>

      <ModalBody dir='rtl'>
        {createInfo.isError ? (
          <Alert color='danger'>
            <div className='alert-body d-flex justify-content-between align-items-center'>
              <span>{getErrorMessage(createInfo.error)}</span>
              <Button size='sm' color='danger' outline onClick={() => createInfo.refetch()}>
                تلاش مجدد
              </Button>
            </div>
          </Alert>
        ) : (
          <>
            <Label className='form-label' for='course-status'>
              وضعیت دوره
            </Label>
            <Select
              inputId='course-status'
              theme={selectThemeColors}
              isClearable={false}
              isLoading={createInfo.isPending}
              className='react-select'
              classNamePrefix='select'
              options={options}
              value={selectedOption}
              onChange={option => setPickedId(option.value)}
              placeholder={createInfo.isPending ? 'در حال بارگذاری...' : 'وضعیت را انتخاب کنید...'}
              noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
            />
          </>
        )}
      </ModalBody>

      <ModalFooter>
        <Button color='secondary' outline onClick={handleClose} disabled={updateStatus.isPending}>
          انصراف
        </Button>
        <Button
          color='primary'
          onClick={handleSubmit}
          disabled={updateStatus.isPending || createInfo.isError || !isChanged}
        >
          {updateStatus.isPending ? <Spinner size='sm' /> : 'اعمال وضعیت'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default CourseStatusModal

// ** React Imports
import { useState } from 'react'

// ** Third Party
import Select from 'react-select'
import toast from 'react-hot-toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Label, Spinner, Alert } from 'reactstrap'

// ** Utils
import { selectThemeColors } from '@utils'
import { getErrorMessage } from '../../../utility/api'
import { getTechnologies } from '../../../utility/api/gat-data/GetCourses'
import { postAddCourseTechnology } from '../../../utility/api/post/AddCourse'

// ** Styles
import '@styles/react/libs/react-select/_react-select.scss'

const CourseTechnologyModal = ({ isOpen, toggle, courseId }) => {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState([])

  const technologies = useQuery({
    queryKey: ['technologies'],
    queryFn: ({ signal }) => getTechnologies({ signal }),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000
  })
  const techList = Array.isArray(technologies?.data?.data) ? technologies.data.data : []
  const options = techList.map(t => ({ value: t.id, label: t.techName }))

  const addTechnologies = useMutation({
    mutationFn: async technologyIds => {
      const results = await Promise.allSettled(
        technologyIds.map(techId => postAddCourseTechnology({ courseId, techId }))
      )
      const failedCount = results.filter(item => item.status === 'rejected').length

      if (failedCount === technologyIds.length) throw new Error('افزودن تکنولوژی انجام نشد')
      return failedCount
    },
    onSuccess: failedCount => {
      if (failedCount > 0) {
        toast.error(`${failedCount} تکنولوژی ثبت نشد (شاید قبلاً اضافه شده باشد)`)
      } else {
        toast.success('تکنولوژی مورد نظر افزوده شد')
      }
      queryClient.invalidateQueries({ queryKey: ['courseDetail', courseId] })
      handleClose()
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  function handleClose() {
    setSelected([])
    toggle()
  }

  const handleSubmit = () => addTechnologies.mutate(selected.map(option => option.value))

  return (
    <Modal isOpen={isOpen} toggle={handleClose} centered>
      <ModalHeader toggle={handleClose}>تکنولوژی و دسته‌بندی</ModalHeader>

      <ModalBody dir='rtl'>
        {technologies.isError ? (
          <Alert color='danger'>
            <div className='alert-body d-flex justify-content-between align-items-center'>
              <span>{getErrorMessage(technologies.error)}</span>
              <Button size='sm' color='danger' outline onClick={() => technologies.refetch()}>
                تلاش مجدد
              </Button>
            </div>
          </Alert>
        ) : (
          <>
            <Label className='form-label' for='course-technologies'>
              تکنولوژی‌های دوره
            </Label>
            <Select
              isMulti
              inputId='course-technologies'
              theme={selectThemeColors}
              isClearable={false}
              isLoading={technologies.isPending}
              className='react-select'
              classNamePrefix='select'
              options={options}
              value={selected}
              onChange={value => setSelected(value || [])}
              placeholder={technologies.isPending ? 'در حال بارگذاری...' : 'تکنولوژی را انتخاب کنید...'}
              noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
            />
          </>
        )}
      </ModalBody>

      <ModalFooter>
        <Button color='secondary' outline onClick={handleClose} disabled={addTechnologies.isPending}>
          انصراف
        </Button>
        <Button
          color='primary'
          onClick={handleSubmit}
          disabled={addTechnologies.isPending || technologies.isError || selected.length === 0}
        >
          {addTechnologies.isPending ? <Spinner size='sm' /> : 'ذخیره تغییرات'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default CourseTechnologyModal

// ** Third Party
import { useMutation } from '@tanstack/react-query'
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Spinner, Alert } from 'reactstrap'

// ** Utils
import { getErrorMessage } from '../../../utility/api'
import { postAnalyzeCourse } from '../../../utility/api/post/AnalyzeCourse'

const buildPrompt = course => `
این دوره را تحلیل کن و نقاط قوت، ضعف و پیشنهاد بهبود بده:
- عنوان: ${course.title}
- توضیحات: ${course.shortDescription || 'ندارد'}
- هزینه: ${course.price}
- وضعیت: ${course.status}
- ظرفیت: ${course.capacity}
- تعداد دانشجو: ${course.studentCount}
- تعداد رزرو: ${course.reserveCount}
- تعداد کامنت: ${course.commentCount}
- امتیاز: ${course.rate}
`

const CourseAiAnalysisModal = ({ isOpen, toggle, course }) => {
  const analyze = useMutation({
    mutationFn: async () => {
      const { data } = await postAnalyzeCourse(buildPrompt(course))
      const text = data?.choices?.[0]?.message?.content
      if (!text) throw new Error('جوابی از هوش مصنوعی دریافت نشد')

      return text
    }
  })

  return (
    <Modal isOpen={isOpen} toggle={toggle} onOpened={() => analyze.mutate()} onClosed={analyze.reset} centered scrollable>
      <ModalHeader toggle={toggle}>تحلیل توسط هوش مصنوعی</ModalHeader>

      <ModalBody dir='rtl'>
        {analyze.isPending && (
          <div className='text-center py-3'>
            <Spinner color='primary' />
          </div>
        )}

        {analyze.isError && (
          <Alert color='danger'>
            <div className='alert-body d-flex justify-content-between align-items-center'>
              <span>{getErrorMessage(analyze.error)}</span>
              <Button size='sm' color='danger' outline onClick={() => analyze.mutate()}>
                تلاش مجدد
              </Button>
            </div>
          </Alert>
        )}

        {analyze.isSuccess && <p style={{ whiteSpace: 'pre-line' }}>{analyze.data}</p>}
      </ModalBody>

      <ModalFooter>
        <Button color='secondary' outline onClick={toggle}>
          انصراف
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default CourseAiAnalysisModal
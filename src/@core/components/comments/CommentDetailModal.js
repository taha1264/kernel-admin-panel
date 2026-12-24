// ** React Imports
import { Link } from 'react-router-dom'

// ** Third Party
import { Modal, ModalHeader, ModalBody, ModalFooter, Badge, Button, Spinner } from 'reactstrap'

const Row = ({ label, children }) => (
  <div className='mb-1'>
    <small className='text-muted d-block'>{label}</small>
    <div className='fw-bold'>{children || '-'}</div>
  </div>
)

const CommentDetailModal = ({ comment, isOpen, toggle, onAccept, onReply, accepting }) => {
  if (!comment) return null

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>جزئیات دیدگاه</ModalHeader>

      <ModalBody dir='rtl'>
        <Row label='نویسنده'>{comment.author}</Row>
        <Row label='استاد دوره'>{comment.teacher}</Row>
        <Row label='دوره'>
          <Link to={`/courses/Detail/${comment.courseId}`}>مشاهده دوره</Link>
        </Row>
        <Row label='عنوان دیدگاه'>{comment.title}</Row>
        <Row label='متن دیدگاه'>
          <span className='fw-normal' style={{ whiteSpace: 'pre-wrap' }}>
            {comment.text}
          </span>
        </Row>
        <Row label='وضعیت'>
          <Badge pill color={comment.accepted ? 'light-success' : 'light-secondary'}>
            {comment.accepted ? 'تایید شده' : 'در انتظار تایید'}
          </Badge>
        </Row>
      </ModalBody>

      <ModalFooter className='justify-content-between'>
        <Button color='secondary' outline onClick={toggle}>
          بستن
        </Button>
        <div className='d-flex gap-1'>
          {!comment.accepted && (
            <Button color='success' disabled={accepting} onClick={() => onAccept(comment)}>
              {accepting && <Spinner size='sm' className='me-50' />}
              تایید دیدگاه
            </Button>
          )}
          <Button color='primary' onClick={() => onReply(comment)}>
            پاسخ
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  )
}

export default CommentDetailModal

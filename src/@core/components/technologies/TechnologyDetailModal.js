// ** Third Party
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap'

const Row = ({ label, children }) => (
  <div className='mb-1'>
    <small className='text-muted d-block'>{label}</small>
    <div className='fw-bold'>{children || '-'}</div>
  </div>
)

const TechnologyDetailModal = ({ technology, isOpen, toggle, onEdit }) => {
  if (!technology) return null

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>جزئیات تکنولوژی</ModalHeader>

      <ModalBody dir='rtl'>
        <Row label='نام'>{technology.techName}</Row>
        <Row label='توضیحات'>
          <span className='fw-normal' style={{ whiteSpace: 'pre-wrap' }}>
            {technology.describe}
          </span>
        </Row>
        <Row label='آیدی والد'>{technology.parentId}</Row>
        <Row label='لینک آیکون'>
          <span className='fw-normal text-break'>{technology.iconAddress}</span>
        </Row>
      </ModalBody>

      <ModalFooter className='justify-content-between'>
        <Button color='secondary' outline onClick={toggle}>
          بستن
        </Button>
        <Button color='primary' onClick={() => onEdit(technology)}>
          ویرایش تکنولوژی
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default TechnologyDetailModal
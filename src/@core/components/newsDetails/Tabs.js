// ** Reactstrap Imports
import { Nav, NavItem, NavLink } from 'reactstrap'

// ** Icons Imports
import { FileText, MessageCircle } from 'react-feather'

const Tabs = ({ activeTab, toggleTab }) => {
  return (
    <Nav pills className='mb-2'>
      <NavItem>
        <NavLink active={activeTab === '1'} onClick={() => toggleTab('1')}>
          <FileText size={18} className='me-50' />
          <span className='fw-bold'>جزییات مقاله</span>
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink active={activeTab === '2'} onClick={() => toggleTab('2')}>
          <MessageCircle size={18} className='me-50' />
          <span className='fw-bold'>مدیریت دیدگاه ها</span>
        </NavLink>
      </NavItem>
    </Nav>
  )
}

export default Tabs

// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party
import Select from 'react-select'
import toast from 'react-hot-toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Modal, ModalHeader, ModalBody, Label, Button, Input, Spinner } from 'reactstrap'

// ** Utils
import { selectThemeColors } from '@utils'
import { getUsersList } from '../../../utility/api/gat-data/GetUsers'
import { postUserAccess } from '../../../utility/api/post/AddUserAccess'
import { getErrorMessage } from '../../../utility/api'

const UserAccessModal = ({ isOpen, toggle, user }) => {
  const queryClient = useQueryClient()
  const [role, setRole] = useState(null)
  const [enable, setEnable] = useState(true)

  const rolesList = useQuery({
    queryKey: ['userRoles'],
    queryFn: ({ signal }) => getUsersList({ PageNumber: 1, RowsOfPage: 1 }, { signal }),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000
  })
  const roleOptions = (rolesList?.data?.data?.roles ?? []).map(r => ({ value: r.id, label: r.name }))

  const userAccess = useMutation({
    mutationFn: postUserAccess,
    onSuccess: () => {
      toast.success(enable ? 'دسترسی اضافه شد' : 'دسترسی گرفته شد')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toggle()
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  useEffect(() => {
    if (isOpen) {
      setRole(null)
      setEnable(true)
    }
  }, [isOpen, user?.id])

  const handleSave = () => {
    if (!role) return toast.error('لطفاً یک نقش انتخاب کنید')
    userAccess.mutate({ userId: user.id, roleId: role.value, enable })
  }

  const fullName = `${user?.fName ?? ''} ${user?.lName ?? ''}`.trim()

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>دسترسی {fullName ? `- ${fullName}` : ''}</ModalHeader>
      <ModalBody>
        <Label className='form-label' for='access-role'>
          نقش
        </Label>
        <Select
          inputId='access-role'
          theme={selectThemeColors}
          className='react-select mb-2'
          classNamePrefix='select'
          placeholder='انتخاب نقش'
          isLoading={rolesList?.isLoading}
          noOptionsMessage={() => 'گزینه‌ای وجود ندارد'}
          options={roleOptions}
          value={role}
          onChange={setRole}
        />

        <div className='form-check form-switch mb-2'>
          <Input type='switch' id='access-enable' checked={enable} onChange={e => setEnable(e.target.checked)} />
          <Label className='form-check-label' for='access-enable'>
            {enable ? 'افزودن دسترسی' : 'گرفتن دسترسی'}
          </Label>
        </div>

        <Button color='primary' onClick={handleSave} disabled={userAccess.isPending}>
          {userAccess.isPending && <Spinner size='sm' className='me-50' />}
          ذخیره تغییرات
        </Button>
      </ModalBody>
    </Modal>
  )
}

export default UserAccessModal

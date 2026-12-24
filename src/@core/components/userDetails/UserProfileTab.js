// ** React Imports
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// ** Third Party
import { Eye, EyeOff } from 'react-feather'
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Form,
  Row,
  Col,
  Label,
  Input,
  InputGroup,
  InputGroupText,
  Button,
  Badge,
  Spinner
} from 'reactstrap'

// ** Components & Utils
import Avatar from '@components/avatar'
import toast from 'react-hot-toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { putEditUser } from '../../../utility/api/put/EditUser'
import { getErrorMessage } from '../../../utility/api'

const roleColors = {
  superadmin: 'light-danger',
  admin: 'light-success',
  teacher: 'light-warning',
  student: 'light-primary'
}

const formatDate = (value, options) => (value ? new Date(value).toLocaleDateString('fa-IR', options) : '')

const yesNo = value => (value ? 'yes' : 'no')

const isValidImage = url => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url)

const getRoleNames = user => (user.roles || []).map(role => role.roleName).filter(Boolean)

const orNull = value => (value === '' ? null : value)

const toForm = user => {
  const roles = getRoleNames(user)

  return {
    firstName: user.fName ?? '',
    lastName: user.lName ?? '',
    email: user.gmail ?? '',
    phone: user.phoneNumber ?? '',
    recoveryEmail: user.recoveryEmail ?? '',
    about: user.userAbout ?? '',
    telegram: user.telegramLink ?? '',
    address: user.homeAdderess ?? '',
    nationalCode: user.nationalCode ?? '',
    linkedin: user.linkdinProfile ?? '',
    isActive: yesNo(user.active !== false),
    isDeleted: yesNo(user.isDelete === true),
    isTeacher: yesNo(roles.includes('teacher')),
    isStudent: yesNo(roles.includes('student')),
    twoStepAuth: yesNo(user.twoStepAuth === true),
    receiveMessageEvent: yesNo(user.receiveMessageEvent === true),
    gender: user.gender === true ? 'male' : 'female'
  }
}

const Field = ({ label, children, md = '3' }) => (
  <Col md={md} sm='6' className='mb-1'>
    <Label className='form-label'>{label}</Label>
    {children}
  </Col>
)

const YesNoSelect = ({ yes, no, ...rest }) => (
  <Input type='select' {...rest}>
    <option value='yes'>{yes}</option>
    <option value='no'>{no}</option>
  </Input>
)

const UserProfileTab = ({ user }) => {
  const [form, setForm] = useState(() => toForm(user))
  const [showPass, setShowPass] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const fullName = `${user.fName ?? ''} ${user.lName ?? ''}`.trim()
  const image = isValidImage(user.currentPictureAddress) ? user.currentPictureAddress : null
  const roles = getRoleNames(user)

  const editUser = useMutation({
    mutationFn: putEditUser,
    onSuccess: data => {
      toast.success(data?.data?.message || 'تغییرات با موفقیت ذخیره شد')
      queryClient.invalidateQueries({ queryKey: ['userDetail'] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['allUsers'] })
      navigate('/users/list')
    },
    onError: error => toast.error(getErrorMessage(error))
  })

  const handleChange = e => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const bind = name => ({ name, value: form[name], onChange: handleChange })

  const handleSubmit = e => {
    e.preventDefault()

    editUser.mutate({
      id: user.id,
      fName: form.firstName.trim(),
      lName: form.lastName.trim(),
      userName: user.userName,
      gmail: form.email.trim(),
      phoneNumber: form.phone.trim(),
      active: form.isActive === 'yes',
      isDelete: form.isDeleted === 'yes',
      isTecher: form.isTeacher === 'yes',
      isStudent: form.isStudent === 'yes',
      recoveryEmail: orNull(form.recoveryEmail.trim()),
      twoStepAuth: form.twoStepAuth === 'yes',
      userAbout: orNull(form.about.trim()),
      currentPictureAddress: user.currentPictureAddress ?? null,
      linkdinProfile: orNull(form.linkedin.trim()),
      telegramLink: orNull(form.telegram.trim()),
      receiveMessageEvent: form.receiveMessageEvent === 'yes',
      homeAdderess: orNull(form.address.trim()),
      nationalCode: form.nationalCode.trim(),
      gender: form.gender === 'male',
      latitude: user.latitude ?? null,
      longitude: user.longitude ?? null,
      insertDate: user.insertDate,
      birthDay: user.birthDay
    })
  }

  return (
    <Card>
      <CardHeader className='border-bottom'>
        <CardTitle tag='h4'>مشخصات کاربری</CardTitle>
      </CardHeader>

      <CardBody>
        <div className='user-detail__hero'>
          {image ? (
            <img src={image} alt={fullName} className='user-detail__avatar' />
          ) : (
            <Avatar color='light-primary' content={fullName} initials className='user-detail__avatar-placeholder' />
          )}
          <div>
            <h4 className='mb-0'>{fullName}</h4>
            <div className='user-detail__roles'>
              {roles.map(role => (
                <Badge key={role} pill color={roleColors[role] || 'light-secondary'}>
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Form */}
        <Form onSubmit={handleSubmit}>
          <Row>
            <Field label='نام'>
              <Input required {...bind('firstName')} />
            </Field>
            <Field label='نام خانوادگی'>
              <Input required {...bind('lastName')} />
            </Field>
            <Field label='ایمیل'>
              <Input required type='email' dir='ltr' {...bind('email')} />
            </Field>
            <Field label='شماره تلفن'>
              <Input dir='ltr' {...bind('phone')} />
            </Field>

            <Field label='ایمیل بازیابی'>
              <Input type='email' dir='ltr' placeholder='ایمیل بازیابی' {...bind('recoveryEmail')} />
            </Field>
            <Field label='درباره من'>
              <Input {...bind('about')} />
            </Field>
            <Field label='آدرس تلگرام'>
              <Input dir='ltr' {...bind('telegram')} />
            </Field>
            <Field label='آدرس محل سکونت'>
              <Input {...bind('address')} />
            </Field>

            <Field label='کد ملی'>
              <Input dir='ltr' {...bind('nationalCode')} />
            </Field>
            <Field label='پروفایل لینکدین'>
              <Input dir='ltr' {...bind('linkedin')} />
            </Field>
            <Field label='وضعیت'>
              <YesNoSelect yes='فعال' no='غیرفعال' {...bind('isActive')} />
            </Field>
            <Field label='حذف'>
              <YesNoSelect yes='حذف شده' no='حذف نشده' {...bind('isDeleted')} />
            </Field>

            <Field label='استاد'>
              <YesNoSelect yes='استاد است' no='استاد نیست' {...bind('isTeacher')} />
            </Field>
            <Field label='دانشجو'>
              <YesNoSelect yes='دانشجو است' no='دانشجو نیست' {...bind('isStudent')} />
            </Field>
            <Field label='احراز هویت دو مرحله ای'>
              <YesNoSelect yes='فعال' no='غیر فعال' {...bind('twoStepAuth')} />
            </Field>
            <Field label='دریافت بازه زمانی پیام'>
              <YesNoSelect yes='فعال' no='غیر فعال' {...bind('receiveMessageEvent')} />
            </Field>

            <Field label='جنسیت'>
              <Input type='select' {...bind('gender')}>
                <option value='male'>مذکر</option>
                <option value='female'>مونث</option>
              </Input>
            </Field>
            <Field label='تاریخ تولد'>
              <Input
                disabled
                dir='ltr'
                defaultValue={formatDate(user.birthDay, {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit'
                })}
              />
            </Field>
            <Field label='تاریخ ثبت حساب'>
              <Input
                disabled
                defaultValue={formatDate(user.insertDate, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              />
            </Field>
            <Field label='رمزعبور'>
              <InputGroup>
                <Input disabled dir='ltr' type={showPass ? 'text' : 'password'} defaultValue={user.password} />
                <InputGroupText className='cursor-pointer' onClick={() => setShowPass(s => !s)}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </InputGroupText>
              </InputGroup>
            </Field>
          </Row>

          <div className='d-flex justify-content-end mt-1'>
            <Button type='submit' color='primary' disabled={editUser.isPending}>
              {editUser.isPending ? <Spinner size='sm' /> : 'ذخیره تغییرات'}
            </Button>
          </div>
        </Form>
      </CardBody>
    </Card>
  )
}

export default UserProfileTab

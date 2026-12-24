// ** React Imports
import { useRef, useState } from 'react'

// ** Third Party
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, CardBody, CardHeader, CardTitle, Spinner } from 'reactstrap'

// ** Custom Components
import Wizard from '@components/wizard'

// ** API & Utils
import { getErrorMessage } from '../utility/api'
import { getCreateCourse } from '../utility/api/gat-data/GetCreateCourse'
import { emptyCourseOptions, mapCreateCourseOptions } from '../utility/mapCourse'

// ** Steps
import AccountDetails from '../@core/components/courses/steps-with-validation-for-add/AccountDetails'
import Address from '../@core/components/courses/steps-with-validation-for-add/Address'
import PersonalInfo from '../@core/components/courses/steps-with-validation-for-add/PersonalInfo'
import SocialLinks from '../@core/components/courses/steps-with-validation-for-add/SocialLinks'
import Review from '../@core/components/courses/steps-with-validation-for-add/Review'

const CourseAdd = () => {
  // ** Ref & State
  const ref = useRef(null)
  const [stepper, setStepper] = useState(null)
  const [formData, setFormData] = useState({})

  const saveStep = (key, data) => setFormData(prev => ({ ...prev, [key]: data }))

  const createInfo = useQuery({
    queryKey: ['courseCreateInfo'],
    queryFn: ({ signal }) => getCreateCourse({ signal }),
    select: mapCreateCourseOptions,
    staleTime: 5 * 60 * 1000
  })

  const options = createInfo.data ?? emptyCourseOptions
  const loadingOptions = createInfo.isFetching

  const steps = [
    {
      id: 'account-details',
      title: 'افزودن اطلاعات دوره',
      subtitle: 'اطلاعات پایه‌ی دوره را وارد کنید',
      content: <AccountDetails stepper={stepper} onSave={saveStep} />
    },
    {
      id: 'step-address',
      title: 'افزودن جزئیات دوره',
      subtitle: 'جزئیات و تنظیمات دوره را وارد کنید',
      content: <Address stepper={stepper} onSave={saveStep} options={options} loading={loadingOptions} />
    },
    {
      id: 'personal-info',
      title: 'اطلاعات سئوی دوره',
      subtitle: 'اطلاعات سئو و تصویر دوره را وارد کنید',
      content: <PersonalInfo stepper={stepper} onSave={saveStep} />
    },
    {
      id: 'social-links',
      title: 'تکنولوژی و دسته‌بندی',
      subtitle: 'تکنولوژی‌ها و دسته‌بندی دوره را انتخاب کنید',
      content: <SocialLinks stepper={stepper} onSave={saveStep} options={options} loading={loadingOptions} />
    },
    {
      id: 'step-Review',
      title: 'بررسی و ثبت دوره',
      subtitle: 'اطلاعات را بررسی کنید و در صورت تأیید ثبت کنید',
      content: <Review stepper={stepper} formData={formData} options={options} />
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle tag='h4'>افزودن دوره جدید</CardTitle>
      </CardHeader>
      <CardBody>
        {createInfo.isError && (
          <Alert color='danger'>
            <div className='alert-body d-flex align-items-center justify-content-between'>
              <span>{getErrorMessage(createInfo.error)}</span>
              <Button color='danger' size='sm' outline onClick={() => createInfo.refetch()} disabled={loadingOptions}>
                {loadingOptions ? <Spinner size='sm' /> : 'تلاش مجدد'}
              </Button>
            </div>
          </Alert>
        )}
        <div className='horizontal-wizard'>
          <Wizard instance={el => setStepper(el)} ref={ref} steps={steps} />
        </div>
      </CardBody>
    </Card>
  )
}

export default CourseAdd

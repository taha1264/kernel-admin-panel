// ** React Imports
import { useRef, useState, useEffect, useCallback } from 'react'

// ** Third Party
import toast from 'react-hot-toast'
import { Alert, Button, Spinner } from 'reactstrap'

// ** Custom Components
import Wizard from '@components/wizard'

// ** API
import { emptyNewsOptions, getNewsCategory } from '../utility/addNews'

// ** Steps
import { getErrorMessage } from '../utility/api'
import AddNewsDetails from '../@core/components/news/steps-with-validation-for-add/AddNewsDetails'
import AddNewsDescribe from '../@core/components/news/steps-with-validation-for-add/AddNewsDescribe'
import NewsSeo from '../@core/components/news/steps-with-validation-for-add/NewsSeo'
import Review from '../@core/components/news/steps-with-validation-for-add/Review'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getNewsWithId } from '../utility/api/gat-data/GetNews'

const AddNews = () => {
  // ** Ref
  const ref = useRef(null)

  const [searchParams] = useSearchParams()

  const newsId = searchParams.get('NewsId')

  const newsDetail = useQuery({
    queryKey: ['newsDetail', newsId],
    queryFn: () => getNewsWithId(newsId),
    enabled: !!newsId
  })
  const newsDetailData = newsDetail?.data?.data?.detailsNewsDto

  // ** State
  const [stepper, setStepper] = useState(null)
  const [formData, setFormData] = useState({})
  const [options, setOptions] = useState(emptyNewsOptions)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const saveStep = (key, data) => setFormData(prev => ({ ...prev, [key]: data }))

  const loadOptions = useCallback(async () => {
    setLoadingOptions(true)
    setLoadError(null)
    try {
      setOptions(await getNewsCategory())
    } catch (err) {
      const message = getErrorMessage(err)
      setLoadError(message)
      toast.error(message)
    } finally {
      setLoadingOptions(false)
    }
  }, [])

  useEffect(() => {
    loadOptions()
  }, [loadOptions])

  useEffect(() => {
    if (newsDetail?.isPending) setLoadingOptions(true)
    else setLoadingOptions(false)
  }, [newsDetail?.isPending])

  const steps = [
    {
      id: 'base-infos',
      title: 'اطلاعات پایه',
      subtitle: 'عنوان و دسته بندی مقاله',
      content: (
        <AddNewsDetails
          stepper={stepper}
          onSave={saveStep}
          options={options.categories}
          loading={loadingOptions}
          isEdit={!!newsId}
          newsData={!!newsId ? newsDetailData : undefined}
        />
      )
    },
    {
      id: 'describe',
      title: 'محتوای مقاله',
      subtitle: 'متن اصلی مقاله',
      content: (
        <AddNewsDescribe
          stepper={stepper}
          onSave={saveStep}
          isEdit={!!newsId}
          newsData={!!newsId ? newsDetailData : undefined}
        />
      )
    },
    {
      id: 'news-seo',
      title: 'کاور مقاله',
      subtitle: 'آپلود عکس مقاله و اطلاعات سئوی مقاله',
      content: (
        <NewsSeo
          stepper={stepper}
          onSave={saveStep}
          isEdit={!!newsId}
          newsData={!!newsId ? newsDetailData : undefined}
        />
      )
    },
    {
      id: 'step-Review',
      title: 'پیش نمایش',
      subtitle: 'تایید نهایی اطلاعات',
      content: <Review stepper={stepper} formData={formData} options={options} isEdit={!!newsId} />
    }
  ]

  return (
    <div className='horizontal-wizard'>
      {loadError && (
        <Alert color='danger'>
          <div className='alert-body d-flex align-items-center justify-content-between'>
            <span>{loadError}</span>
            <Button color='danger' size='sm' outline onClick={loadOptions} disabled={loadingOptions}>
              {loadingOptions ? <Spinner size='sm' /> : 'تلاش مجدد'}
            </Button>
          </div>
        </Alert>
      )}
      <Wizard instance={el => setStepper(el)} ref={ref} steps={steps} />
    </div>
  )
}

export default AddNews

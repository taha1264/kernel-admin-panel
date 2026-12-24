// ** Custom Components
import Avatar from '@components/avatar'

// ** Icons Imports
import { Calendar, User } from 'react-feather'

// ** Reactstrap Imports
import { Card, CardTitle, CardBody, CardText, Row, Button, Col, Spinner, Badge } from 'reactstrap'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { putActiveAndDeActiveNews } from '../../../utility/api/put/ActiveDeActiveNews'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

const NewsDetailRightCard = ({ newsDetailData, isPending }) => {
  const navigate = useNavigate()

  const queryClient = useQueryClient()

  const handleActiveDeActiveNews = useMutation({
    mutationFn: putActiveAndDeActiveNews,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['newsDetail']
      })
    },
    onError: () => {
      toast.error('مشکلی پیش آمده است')
    }
  })

  useEffect(() => {
    if (handleActiveDeActiveNews?.isPending) toast('در حال بارگزاری')
  }, [handleActiveDeActiveNews?.isPending])

  const handleStatus = status => {
    if (!handleActiveDeActiveNews?.isPending) {
      const formData = new FormData()

      formData.append('Active', status)
      formData.append('Id', newsDetailData?.id)

      handleActiveDeActiveNews?.mutate(formData)
    }
  }

  return (
    <Card className='card-developer-meetup'>
      <div className='meetup-img-wrapper rounded-top text-center'>
        <img src={newsDetailData?.currentImageAddress} height='170' />
      </div>
      <CardBody>
        <div className='meetup-header d-flex align-items-center'>
          <div className='my-auto'>
            <CardTitle tag='h4' className='mb-25'>
              {newsDetailData?.title}
            </CardTitle>
            {newsDetailData?.active ? (
              <Badge color='light-success' pill>
                فعال
              </Badge>
            ) : (
              <Badge color='light-danger' pill>
                غیرفعال
              </Badge>
            )}
          </div>
        </div>
        <Row>
          <div className='d-flex'>
            <Avatar color='light-primary' className='rounded me-1' icon={<Calendar size={18} />} />
            <div className='d-flex justify-content-between align-items-center' style={{ width: '100%' }}>
              <Col>
                <h6 className='mb-0'>تاریخ ثبت</h6>
                <small>
                  {new Date(newsDetailData?.insertDate ?? 0).toLocaleDateString('fa-Ir-u-nu-latn', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </small>
              </Col>

              <Col>
                <h6 className='mb-0'> آخرین آپدیت</h6>
                <small>
                  {new Date(newsDetailData?.updateDate ?? 0).toLocaleDateString('fa-Ir-u-nu-latn', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </small>
              </Col>
            </div>
          </div>
          <div className='d-flex mt-2'>
            <Avatar color='light-primary' className='rounded me-1' icon={<User size={18} />} />
            <div className='d-flex justify-content-between align-items-center' style={{ width: '100%' }}>
              <Col>
                <h6 className='mb-0'>نام نویسنده</h6>
                <small>
                  {newsDetailData?.addUserFullName} {}
                </small>
              </Col>

              <Col>
                <h6 className='mb-0'>آیدی نویسنده</h6>
                <small>
                  {newsDetailData?.userId} {}
                </small>
              </Col>
            </div>
          </div>
        </Row>

        <div className='meetup-header d-flex align-items-center' style={{ marginTop: '20px' }}>
          <div className='my-auto'>
            <CardTitle tag='h4' className='mb-25'>
              جزییات مقاله
            </CardTitle>
            <CardText title={'آیدی: ' + newsDetailData?.newsCatregoryId} className='mb-0'>
              دسته بندی: {newsDetailData?.newsCatregoryName}
            </CardText>
            <CardText className='mb-0'>عنوان سئو: {newsDetailData?.googleTitle}</CardText>
            <CardText className='mb-0'>کلمات کلیدی: {newsDetailData?.keyword}</CardText>
            <CardText className='mb-0'>
              نمایش در اسلایدر:
              {newsDetailData?.isSlider ? (
                <Badge color='light-success' pill>
                  بله
                </Badge>
              ) : (
                <Badge color='light-danger' pill>
                  خیر
                </Badge>
              )}
            </CardText>
          </div>
        </div>
        <Col>
          <Row onClick={() => navigate(`/news/newsAdd?NewsId=${newsDetailData.id}`)} style={{ marginBottom: '15px' }}>
            <Button.Ripple color='primary' className='mb-22'>
              ویرایش
            </Button.Ripple>
          </Row>
          {handleActiveDeActiveNews?.isPending || isPending ? (
            <div className='my-2 font-large-1 mx-auto' style={{ width: 'fit-content' }}>
              <Spinner type='grow' color='primary' />
            </div>
          ) : (
            <Row>
              {!newsDetailData?.active ? (
                <Button.Ripple onClick={() => handleStatus(true)} color='primary' outline>
                  فعال کردن
                </Button.Ripple>
              ) : (
                <Button.Ripple onClick={() => handleStatus(false)} color='danger' outline>
                  غیرفعال کردن
                </Button.Ripple>
              )}
            </Row>
          )}
        </Col>
      </CardBody>
    </Card>
  )
}

export default NewsDetailRightCard

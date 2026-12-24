import api from './api'

export const CREATE_NEWS_INFO_PATH = '/News/GetListNewsCategory'

export const CREATE_NEWS_PATH = '/News/CreateNews'

export const UPDATE_NEWS_PATH = '/News/UpdateNews'

const toOptions = (list, valueKey, labelKey) =>
  (list || []).map(item => ({ value: item[valueKey], label: item[labelKey] }))

export const getNewsCategory = async () => {
  const { data } = await api.get(CREATE_NEWS_INFO_PATH)

  return {
    categories: toOptions(data, 'id', 'categoryName')
  }
}

export const emptyNewsOptions = {
  categories: []
}

//step2
export const createNews = async ({ basic = {}, details = {}, seo = {} }) => {
  const body = new FormData()

  const add = (key, value) => {
    if (value === undefined || value === null || value === '') return
    body.append(key, value)
  }

  add('Title', basic.title)
  add('MiniDescribe', basic.shortDescription)
  add('NewsCatregoryId', basic.newsCategoryId)
  add('Keyword', basic.keyword)
  add('IsSlider', basic.isSlider)
  add('Describe', details.description ? JSON.stringify(details.description) : null)
  add('GoogleTitle', seo.googleTitle)
  add('GoogleDescribe', seo.googleDescribe)
  if (seo.image) body.append('Image', seo.image)

  const { data } = await api.post(CREATE_NEWS_PATH, body, { timeout: 100000, headers: { 'Content-Type': undefined } })

  //message
  if (data && data.success === false) throw new Error(data.message || 'ساخت مقاله انجام نشد')
  return data
}

// edit
export const updateNews = async ({ basic = {}, details = {}, seo = {} }) => {
  const body = new FormData()

  const add = (key, value) => {
    if (value !== undefined && value !== null) {
      return body.append(key, value)
    }
  }

  add('Id', basic.newsId)
  add('Title', basic.title)
  // add('SlideNumber', undefined)
  add('MiniDescribe', basic.shortDescription)
  add('NewsCatregoryId', basic.newsCategoryId)
  add('Keyword', basic.keyword)
  add('IsSlider', basic.isSlider)
  add('Active', basic.isActive)
  add('Describe', details.description ? JSON.stringify(details.description) : null)
  add('GoogleTitle', seo.googleTitle)
  add('GoogleDescribe', seo.googleDescribe)
  body.append('CurrentImageAddress', basic.currentImageAddress)
  body.append('CurrentImageAddressTumb', basic.currentImageAddressTumb)
  if (seo.image) {
    body.append('Image', seo.image)
  }

  const { data } = await api.put(UPDATE_NEWS_PATH, body, { timeout: 100000, headers: { 'Content-Type': undefined } })

  //message
  if (data && data.success === false) throw new Error(data.message || 'مقاله بروز نشد')
  return data
}

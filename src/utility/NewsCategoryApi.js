import api from './api'

const CATEGORY_LIST_PATH = '/News/GetListNewsCategory'
const CREATE_CATEGORY_PATH = '/News/CreateNewsCategory'
const UPDATE_CATEGORY_PATH = '/News/UpdateNewsCategory'

const UPLOAD_CONFIG = { timeout: 160000 }

export const gatNewsCategoryList = ({ signal } = {}) => api.get(CATEGORY_LIST_PATH, { signal })

export const addCategoryToNews = formData => api.post(CREATE_CATEGORY_PATH, formData, UPLOAD_CONFIG)

export const editCategoryToNews = formData => api.put(UPDATE_CATEGORY_PATH, formData, UPLOAD_CONFIG)

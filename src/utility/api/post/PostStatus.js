import api, { assertOk } from '../../api'

export const postStatus = async body => {
  const { data } = await api.post('/Status', body)

  return assertOk(data, 'افزودن وضعیت انجام نشد')
}
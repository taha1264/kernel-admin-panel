import api, { assertOk } from '../../api'

export const putStatus = async body => {
  const { data } = await api.put('/Status', body)

  return assertOk(data, 'ویرایش وضعیت انجام نشد')
}
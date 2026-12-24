import api, { assertOk } from '../../api'

export const putTechnology = async body => {
  const { data } = await api.put('/Technology', body)

  return assertOk(data, 'ویرایش تکنولوژی انجام نشد')
}
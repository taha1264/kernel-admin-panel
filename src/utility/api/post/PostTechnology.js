import api, { assertOk } from '../../api'

export const postTechnology = async body => {
  const { data } = await api.post('/Technology', body)

  return assertOk(data, 'افزودن تکنولوژی انجام نشد')
}
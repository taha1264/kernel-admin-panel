import api from '../../api'

const config = skipAuthRedirect => ({ skipAuthRedirect })


export const postAddGroup = body => api.post('/group/create', body, { skipAuthRedirect: true })
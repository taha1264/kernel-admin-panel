import api from '../../api'

export const getProfileInfo = () => api.get('/SharePanel/GetProfileInfo')

export const getAllUsers = (params) => {
    const response = api.get('/User/UserMannage' , {params})
    return response
}
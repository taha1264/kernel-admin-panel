import api from '../../api'

const CLASSROOMS_PATH = '/ClassRoom'
const BUILDINGS_PATH = '/Building'

export const getClassRooms = ({ signal } = {}) => api.get(CLASSROOMS_PATH, { signal })

export const getBuildings = ({ signal } = {}) => api.get(BUILDINGS_PATH, { signal })

export const getClassRoomDetail = (id, { signal } = {}) => api.get(`${CLASSROOMS_PATH}/${id}`, { signal })
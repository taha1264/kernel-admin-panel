import api from "../../api"

const mapBuilding = c => ({
  id: c.id,
  floor: c.floor,
  title: c.buildingName,
  latitude: c.latitude,
  longitude: c.longitude,
  active: c.active,
})

export const getBuildings = async ({ signal } = {}) => {
  const { data } = await api.get('/Building', {signal})

  return (data || []).map(mapBuilding)
}

export const getBuildingDetails  = (id) => {
	const response = api.get(`/Building/${id}`)
	return response
}


const mapDepartment = c => ({
  id: c.id,
  buildingId: c.buildingId,
  title: c.depName,
  managerId: c.managerId,
  floor: c.building.floor,
  latitude: c.building.latitude,
  longitude: c.building.longitude,
  active: c.building.active,
  buildingName: c.buildingName,
})

export const getDepartment = async ({ signal } = {}) => {
  const { data } = await api.get('/Department', {signal})

  return (data || []).map(mapDepartment)
}

export const getDepartmentDetails  = (id) => {
	const response = api.get(`/Department/${id}`)
	return response
}
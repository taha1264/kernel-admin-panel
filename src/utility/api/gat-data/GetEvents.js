import axios from "axios"

const BASE_URL = import.meta.env.VITE_MOCK_API

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': undefined }
})

const mapEvent = c => ({
	id : c.id,
	title : c.title,
	description : c.description,
	image : c.image,
	typeId : c.typeId,
	typeName : c.typeName,
	instructorId : c.instructorId,
	instructorName : c.instructorName,
	beginDate : c.beginDate,
	capacity : c.capacity,
	cost : c.cost,
	isPublished : c.isPublished,
	latLocation : c.latLocation,
	lngLocation : c.lngLocation,
	address : c.address,
	meetingLink : c.meetingLink,
})

export const getEvents = async ({ signal } = {}) => {
  const { data } = await api.get('/events', {signal})

  return (data || []).map(mapEvent)
}

export const getEventDetails = (id) => {
    const response = api.get(`/events/${id}`)
    return response
}

export const getRegistrations = async (eventId) => {
  const response = await api.get(`/registrations?eventId=${eventId}`);

  return response.data;
};
import axios from "axios"

const BASE_URL = import.meta.env.VITE_MOCK_API

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': undefined }
})

export const deleteEvents = eventId => api.delete(`/events/${eventId}`)
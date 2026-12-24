// ** Redux Imports
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// ** Axios Imports
import axios from 'axios'
import api from '../../../../utility/api'

export const fetchEventsAdmin = createAsyncThunk('appCalendar/fetchEventsAdmin', async ({ params }) => {
  const response = await api.get('/Schedual/GetAdminScheduals', {
    params: {
      ...params
    }
  })
  return response.data
})

export const fetchEventsTeacher = createAsyncThunk('appCalendar/fetchEventsTeacher', async ({ params }) => {
  const response = await api.get('/Schedual/GetTeacherScheduals', {
    params: {
      ...params
    }
  })
  return response.data
})

export const fetchEventsStudent = createAsyncThunk('appCalendar/fetchEventsStudent', async ({ params }) => {
  const response = await api.get('/Schedual/GetStudentScheduals', {
    params: {
      ...params
    }
  })
  return response.data
})

export const addEvent = createAsyncThunk('appCalendar/addEvent', async (event, { dispatch, getState }) => {
  await api.post('/Schedual/AddSchedualSingle', event, {
    currentCurseId: event.currentCurseId
  })
  await dispatch(fetchEventsAdmin(getState().appCalendar.selectedCalendars))
  await dispatch(fetchEventsTeacher(getState().appCalendar.selectedCalendars))
  await dispatch(fetchEventsStudent(getState().appCalendar.selectedCalendars))
  return event
})

export const setFormingForSchedual = body => api.put('/Schedual/LockToRiase', body)

export const getSingleScheduleAccessList = scheduleId => api.get(`/Schedual/GetStudentScheduals/${scheduleId}`)

export const updateEvent = createAsyncThunk('appCalendar/updateEvent', async (event, { dispatch, getState }) => {
  await axios.post('/apps/calendar/update-event', { event })
  await dispatch(fetchEventsAdmin(getState().appCalendar.selectedCalendars))
  await dispatch(fetchEventsTeacher(getState().appCalendar.selectedCalendars))
  await dispatch(fetchEventsStudent(getState().appCalendar.selectedCalendars))
  return event
})

export const updateFilter = createAsyncThunk('appCalendar/updateFilter', async (filter, { dispatch, getState }) => {
  if (getState().calendar.selectedCalendars.includes(filter)) {
    await dispatch(fetchEvents(getState().calendar.selectedCalendars.filter(i => i !== filter)))
  } else {
    await dispatch(fetchEvents([...getState().calendar.selectedCalendars, filter]))
  }
  return filter
})

export const updateAllFilters = createAsyncThunk('appCalendar/updateAllFilters', async (value, { dispatch }) => {
  if (value === true) {
    await dispatch(fetchEvents(['Personal', 'Business', 'Family', 'Holiday', 'ETC']))
  } else {
    await dispatch(fetchEvents([]))
  }
  return value
})

export const removeEvent = createAsyncThunk('appCalendar/removeEvent', async id => {
  await axios.delete('/apps/calendar/remove-event', { id })
  return id
})

const handleEventsFulfilled = (state, action) => {
  state.loading = false
  state.events = Array.isArray(action.payload) ? action.payload : []
}

export const appCalendarSlice = createSlice({
  name: 'appCalendar',
  initialState: {
    events: [],
    selectedEvent: {},
    selectedCalendars: [],
    loading: false
  },
  reducers: {
    selectEvent: (state, action) => {
      state.selectedEvent = action.payload
    },
    clearEvents: state => {
      state.events = []
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchEventsAdmin.pending, state => {
        state.loading = true
      })
      .addCase(fetchEventsTeacher.pending, state => {
        state.loading = true
      })
      .addCase(fetchEventsStudent.pending, state => {
        state.loading = true
      })

      .addCase(fetchEventsAdmin.fulfilled, handleEventsFulfilled)
      .addCase(fetchEventsTeacher.fulfilled, handleEventsFulfilled)
      .addCase(fetchEventsStudent.fulfilled, handleEventsFulfilled)

      .addCase(fetchEventsAdmin.rejected, state => {
        state.loading = false
      })
      .addCase(fetchEventsTeacher.rejected, state => {
        state.loading = false
      })
      .addCase(fetchEventsStudent.rejected, state => {
        state.loading = false
      })
  }
})

export const { selectEvent , clearEvents } = appCalendarSlice.actions

export default appCalendarSlice.reducer

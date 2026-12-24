const MEET_BASE_URL = 'https://meet.jit.si'

export const getMeetLink = (courseId , groupId) => `${MEET_BASE_URL}/kernel-${courseId}-${groupId}`

export const getEventMeetLink = key => `${MEET_BASE_URL}/kernel-event-${key}`

export const generateEventMeetLink = () => getEventMeetLink(Math.random().toString(36).slice(2, 10))
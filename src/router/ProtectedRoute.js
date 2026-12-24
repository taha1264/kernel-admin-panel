import { Navigate } from 'react-router-dom'
import { getToken } from '../utility/api'

export const ProtectedRoute = ({ children }) => {
  if (!getToken()) {
    return <Navigate to='/login' replace />
  }
  return children
}

export const GuestRoute = ({ children }) => {
  if (getToken()) {
    return <Navigate to='/home' replace />
  }
  return children
}

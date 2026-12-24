export const shouldRetry = (failureCount, error) => {
  const status = error?.response?.status
  if (status && status < 500) return false
  return failureCount < 2
}

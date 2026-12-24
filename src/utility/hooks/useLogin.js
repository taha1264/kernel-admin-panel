import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage, loginRequest } from '../api'

export const useLogin = () =>
  useMutation({
    mutationFn: loginRequest,
    onSuccess: () => toast.success('با موفقیت وارد شدید'),
    onError: error => toast.error(getErrorMessage(error))
  })

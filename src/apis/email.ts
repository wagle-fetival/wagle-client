import { api } from './client'

// 이메일로 인증번호 보내기 (성공하면 200 + 텍스트)
export const sendEmailCode = (email: string) => api.post<string>('/api/email/send', { email })

// 인증번호가 맞는지 확인하기 (성공하면 200 + 텍스트)
export const verifyEmailCode = (email: string, code: string) =>
  api.post<string>('/api/email/verify', { email, code })

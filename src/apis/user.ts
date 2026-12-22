import type { User } from '../types/user'
import { api } from './client'

// 로그인하기 (성공하면 서버가 JSESSIONID 쿠키를 주고, 브라우저가 알아서 저장함)
export const login = (email: string, password: string) =>
  api.post<User>('/api/users/login', { email, password })

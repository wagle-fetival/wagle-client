import type { User } from '../types/user'
import { api } from './client'

// 로그인하기 (성공하면 서버가 JSESSIONID 쿠키를 주고, 브라우저가 알아서 저장함)
export const login = (email: string, password: string) =>
  api.post<User>('/api/users/login', { email, password })

// 회원가입하기 (성공하면 201 + 가입한 회원 정보). 서버는 이름을 nickname으로 받음
export const signup = (name: string, email: string, password: string) =>
  api.post<User>('/api/users/signup', { nickname: name, email, password })

import type { User } from '../types/user'

const AUTH_STORAGE_KEY = 'wagle_logged_in'

export function isLoggedIn() {
  return localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
}

export function markLoggedIn() {
  localStorage.setItem(AUTH_STORAGE_KEY, 'true')
}

export function markLoggedOut() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

// 관리자인지 확인 (GET /api/users/me 응답의 role이 'ADMIN'이면 관리자)
export function isAdmin(user: User) {
  return user.role === 'ADMIN'
}

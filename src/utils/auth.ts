import type { User } from '../types/user'

const AUTH_STORAGE_KEY = 'wagle_logged_in'
const AUTH_CHANGE_EVENT = 'wagle-auth-change' // 같은 탭에 로그인 상태 변화를 알리는 이벤트

// 저장된 로그인 기록을 서버에서 확인했는지 (새로고침하면 false로 돌아가서 다시 확인함)
let isVerified = false

export function isLoggedIn() {
  return localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
}

export function isLoginVerified() {
  return isVerified
}

// 서버가 로그인을 확인해 줬을 때 부름
export function markLoggedIn() {
  localStorage.setItem(AUTH_STORAGE_KEY, 'true')
  isVerified = true
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function markLoggedOut() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  isVerified = false
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

// 로그인 상태가 바뀔 때마다 callback 실행 (돌려주는 함수를 부르면 그만 들음)
export function subscribeAuth(callback: () => void) {
  window.addEventListener(AUTH_CHANGE_EVENT, callback) // 같은 탭
  window.addEventListener('storage', callback) // 다른 탭
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

// 관리자인지 확인 (GET /api/users/me 응답의 role이 'ADMIN'이면 관리자)
export function isAdmin(user: User) {
  return user.role === 'ADMIN'
}

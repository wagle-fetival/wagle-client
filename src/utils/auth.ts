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

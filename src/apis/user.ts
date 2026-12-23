import type { User } from '../types/user'
import { api } from './client'

// 내 정보 가져오기 (로그인했으면 200 + User, 아니면 401)
export const getMe = () => api.get<User>('/api/users/me')

// 이름 바꾸기: 서버는 이름을 nickname으로 받음 (한글 2~5자가 아니면 400 INVALID_NAME)
export const updateMyName = (userId: number, name: string) =>
  api.patch<User>(`/api/users/${userId}`, { nickname: name })

// 프로필 사진 올리기: 사진은 JSON이 아니라 FormData의 file 칸에 담아서 보냄
export const uploadProfileImage = (file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api.post<User>('/api/users/me/profile-image', form)
}

// 프로필 사진 지우기 (지운 뒤의 회원 정보를 돌려줌)
export const deleteProfileImage = () => api.delete<User>('/api/users/me/profile-image')

// 로그아웃: 서버 세션을 만료시키고 클라이언트의 로그인 상태도 함께 초기화한다.
// 로그인은 DataGSM으로만 함 → apis/datagsm.ts
export const logout = () => api.post<void>('/api/users/logout')

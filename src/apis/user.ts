import type { User } from '../types/user'
import { api } from './client'

let meRequest: Promise<User> | null = null // 지금 진행 중인 내 정보 요청

// 내 정보 가져오기 (로그인했으면 200 + User, 아니면 401)
// 헤더와 페이지가 동시에 불러도 요청은 한 번만 보내고 결과를 같이 씀 (끝나면 비워서 다음엔 새로 요청)
export const getMe = () => {
  meRequest ??= api.get<User>('/api/users/me').finally(() => {
    meRequest = null
  })
  return meRequest
}

// 이름은 DataGSM 로그인 때 실명으로 저장되고 실명제라서 화면에서 바꾸지 않음 (이름 수정 함수 없음)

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

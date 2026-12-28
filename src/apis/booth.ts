import type { Booth, Grade } from '../types/booth'
import { api } from './client'

export type BoothCreateRequest = {
  festivalId: number
  userId: number
  categoryId: number
  locationId: number
  name: string
  description: string
  grade?: number
  password?: string // 부스를 수정·삭제할 때 쓰는 비밀번호
}

// 한 축제의 부스 목록 가져오기 (로그인 없이 가능). grade를 주면 그 학년 부스만
export const getBooths = (festivalId: number, grade: Grade | null) => {
  const query = new URLSearchParams({ festivalId: String(festivalId) }) // 주소 뒤 ?a=1&b=2 만들기
  if (grade) query.set('grade', String(grade))
  return api.get<Booth[]>(`/api/booths?${query}`)
}

export const createBooth = (body: BoothCreateRequest) => api.post<Booth>('/api/booths', body)

// 부스 포스터 올리기·바꾸기 (로그인 필요): 프로필 사진처럼 FormData의 file 칸에 담아서 보냄
export const uploadBoothPoster = (boothId: number, file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api.post<Booth>(`/api/booths/${boothId}/poster`, form)
}

// 부스 포스터 지우기 (로그인 필요). 지운 뒤의 부스 정보를 돌려줌
export const deleteBoothPoster = (boothId: number) =>
  api.delete<Booth>(`/api/booths/${boothId}/poster`)

// TODO: 관리자 부스 수정·삭제 화면을 만들 때 함수 추가하기
//   PATCH /api/booths/{boothId}, DELETE /api/booths/{boothId}
//   관리자는 비밀번호 없이 가능 (명세에는 body에 password 칸이 있음 → 빼고 보내도 되는지 백엔드 확인)
//   에러 403 ADMIN_ONLY는 utils/adminError.ts의 toAdminErrorMessage로 문구 바꾸기

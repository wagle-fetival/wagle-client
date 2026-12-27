import type { Performance, PerformanceCreateRequest } from '../types/performance'
import { api } from './client'

// 한 축제의 공연 목록 가져오기 (로그인 없이 가능)
export const getPerformances = (festivalId: number) =>
  api.get<Performance[]>(`/api/perfor?festivalId=${festivalId}`)

// 공연 등록 (로그인 필요). body: { festivalId, performer, genre, description, password }
// 시간·장소·userId를 빼고 보냈을 때 서버가 400을 주면 화면에 에러 문구를 보여줌
export const createPerformance = (body: PerformanceCreateRequest) =>
  api.post<Performance>('/api/perfor', body)

// TODO: 관리자 공연 수정·삭제 화면을 만들 때 함수 추가하기
//   PATCH /api/perfor/{performanceId}, DELETE /api/perfor/{performanceId}
//   관리자는 비밀번호 없이 가능 (명세에는 body에 password 칸이 있음 → 빼고 보내도 되는지 백엔드 확인)
//   에러 403 ADMIN_ONLY는 utils/adminError.ts의 toAdminErrorMessage로 문구 바꾸기

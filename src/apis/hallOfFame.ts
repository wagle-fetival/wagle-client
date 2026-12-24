import type { HallOfFame, HallOfFameRequest } from '../types/hallOfFame'
import { api } from './client'

// 한 축제의 명예의 전당 기록 보기 (로그인 없이 가능)
// 명세에는 year 조건도 있지만 지금은 축제 id로만 찾음
export const getHallOfFame = (festivalId: number) =>
  api.get<HallOfFame[]>(`/api/hall-of-fame?festivalId=${festivalId}`)

// 명예의 전당 기록 등록 (축제 id는 주소가 아니라 body에 들어감)
export const createHallOfFame = (body: HallOfFameRequest) =>
  api.post<HallOfFame>('/api/hall-of-fame', body)

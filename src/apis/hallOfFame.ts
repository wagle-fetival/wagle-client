import type { HallOfFame, HallOfFameRequest } from '../types/hallOfFame'
import { api } from './client'

// 명예의 전당 기록 등록 (축제 id는 주소가 아니라 body에 들어감)
export const createHallOfFame = (body: HallOfFameRequest) =>
  api.post<HallOfFame>('/api/hall-of-fame', body)

import type { Performance } from '../types/performance'
import { api } from './client'

// 한 축제의 공연 목록 가져오기 (로그인 없이 가능)
export const getPerformances = (festivalId: number) =>
  api.get<Performance[]>(`/api/perfor?festivalId=${festivalId}`)

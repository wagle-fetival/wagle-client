import type { Performance } from '../types/performance'
import { api } from './client'

// 공연 목록 가져오기 (로그인 없이 가능, 모든 축제의 공연이 한꺼번에 옴)
export const getPerformances = () => api.get<Performance[]>('/api/perfor')

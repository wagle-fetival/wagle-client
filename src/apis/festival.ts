import type { Festival } from '../types/festival'
import { api } from './client'

// 축제 목록 가져오기 (로그인 없이 가능)
export const getFestivals = () => api.get<Festival[]>('/api/festival')

import type { Festival, FestivalCreateRequest } from '../types/festival'
import { checkArray } from '../utils/checkArray'
import { api } from './client'

// 축제 목록 가져오기 (로그인 없이 가능)
export const getFestivals = () => api.get<Festival[]>('/api/festival')

// 이름으로 축제 찾기 (같은 이름이 여러 해 있으면 가장 최근 해). 없으면 null
export const findFestival = async (name: string) => {
  const festivals = checkArray(await getFestivals())
  const matched = festivals.filter((festival) => festival.name === name)
  return matched.sort((a, b) => b.year - a.year)[0] ?? null
}

// 축제 등록. body: { name, year, startDate, endDate, description, password }
export const createFestival = (body: FestivalCreateRequest) =>
  api.post<Festival>('/api/festival', body)

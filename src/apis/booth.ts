import type { Booth, Grade } from '../types/booth'
import { api } from './client'

// 한 축제의 부스 목록 가져오기 (로그인 없이 가능). grade를 주면 그 학년 부스만
export const getBooths = (festivalId: number, grade: Grade | null) => {
  const query = new URLSearchParams({ festivalId: String(festivalId) }) // 주소 뒤 ?a=1&b=2 만들기
  if (grade) query.set('grade', String(grade))
  return api.get<Booth[]>(`/api/booths?${query}`)
}

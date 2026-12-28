import type { Festival, FestivalCreateRequest } from '../types/festival'
import { api } from './client'

// 축제 목록 가져오기 (로그인 없이 가능). 관리자 화면·내 정보처럼 전체 목록이 필요한 곳에서 씀
export const getFestivals = () => api.get<Festival[]>('/api/festival')

// 이름으로 축제 찾기 (같은 이름이 여러 해 있으면 가장 최근 해). 없으면 null
// 서버 조건 ?name= 으로 요청 (URLSearchParams가 한글을 %EC%B2%B4... 처럼 바꿔 줌)
// year는 일부러 안 보냄: 연도가 등록되지 않은 축제는 year 조건을 넣으면 안 나옴 (백엔드 안내)
// 서버가 조건을 모르거나(배포 전) 비슷한 이름까지 주더라도, 이름이 정확히 같은 것만 남김
export const findFestival = async (name: string) => {
  const query = new URLSearchParams({ name })
  const response = await api.get<Festival | Festival[]>(`/api/festival?${query}`)
  // 배포 서버는 name 조건 조회 시 단일 객체를, 구버전 서버는 배열을 반환할 수 있음
  const festivals = Array.isArray(response) ? response : [response]
  const matched = festivals.filter((festival) => festival.name === name)
  // 연도가 없는 축제(null)는 가장 오래된 것으로 취급
  return matched.sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0] ?? null
}

// 축제 등록. body: { name, year, startDate, endDate, description, password }
export const createFestival = (body: FestivalCreateRequest) =>
  api.post<Festival>('/api/festival', body)

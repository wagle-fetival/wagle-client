import type { Festival, UpcomingFestival } from '../types/festival'
import { getFestivalStatus, type FestivalStatus } from './festivalDate'

// 메인 화면에 보여줄 축제들. 소개·주소·장소는 여기 값을 쓰고,
// 날짜는 서버(GET /api/festival)에 없거나 요청이 실패했을 때만 씀
export const UPCOMING_FESTIVALS: UpcomingFestival[] = [
  {
    name: '동백제',
    intro: '부스와 공연이 함께 열리는 학교 축제',
    href: '/dongbaek',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
    place: '각 반 및 금봉관 2층 강당',
  },
  {
    name: 'Idea Festival',
    intro: '아이디어를 나누고 새로운 팀을 만나는 날',
    href: '/#ape', // 메인 안의 화면
    startDate: '2026-12-29',
    endDate: '2026-12-30',
    place: '금봉관 2층 강당',
  },
  {
    name: 'DevFest',
    intro: '학생들의 프로젝트와 팀을 만나는 날',
    href: '/#devfest', // 메인 안의 화면
    startDate: null,
    place: null,
  },
  {
    name: '체육대회',
    intro: '종목별 대진표와 1등 팀을 보는 날',
    href: '/sports',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
    place: null,
  },
]

// 이름으로 축제 일정 찾기 (없으면 undefined)
export const findUpcomingFestival = (name: string) =>
  UPCOMING_FESTIVALS.find((festival) => festival.name === name)

// 서버에 같은 이름의 축제가 있으면 날짜를 서버 값으로 바꿈 (여러 해 있으면 가장 최근 해)
export const applyServerDates = (serverFestivals: Festival[]): UpcomingFestival[] =>
  UPCOMING_FESTIVALS.map((festival) => {
    const server = serverFestivals
      .filter(({ name }) => name === festival.name)
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0]
    if (!server) return festival // 서버에 없는 축제는 코드 날짜 그대로
    return {
      ...festival,
      startDate: server.startDate ?? null,
      endDate: server.endDate ?? undefined,
    }
  })

// 카드 순서: 진행 중 → 다가오는 → 일정 등록 전 → 종료
const STATUS_ORDER: Record<FestivalStatus, number> = {
  ongoing: 0,
  upcoming: 1,
  noDate: 2,
  ended: 3,
}

// 상태 순서로 정렬, 상태가 같으면 시작일이 빠른 순 (날짜도 같으면 위 목록 순서)
export const sortFestivals = (festivals: UpcomingFestival[], today: string) => {
  const order = ({ startDate, endDate }: UpcomingFestival) =>
    STATUS_ORDER[getFestivalStatus(startDate, endDate, today)]
  return [...festivals].sort(
    (a, b) => order(a) - order(b) || (a.startDate ?? '').localeCompare(b.startDate ?? ''),
  )
}

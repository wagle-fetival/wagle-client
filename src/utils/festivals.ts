import type { UpcomingFestival } from '../types/festival'

// TODO: 백엔드 축제 API(GET /api/festival)에 날짜·장소가 생기면 그 값으로 바꾸기
// 지금 응답에는 id, name, year만 있어서 시안(Main.html) 값을 그대로 적어 둠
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
    href: null, // 아직 페이지 없음
    startDate: '2026-12-29',
    endDate: '2026-12-30',
    place: '금봉관 2층 강당',
  },
  {
    name: 'DevFest',
    intro: '학생들의 프로젝트와 팀을 만나는 날',
    href: null, // 아직 페이지 없음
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

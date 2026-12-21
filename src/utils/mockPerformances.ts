import type { Performance } from '../types/performance'

// 오늘 날짜를 '2026-12-21' 모양으로 만들기 (sv-SE: 날짜를 이 모양으로 적는 스웨덴 형식)
const today = new Date().toLocaleDateString('sv-SE')

// TODO: 백엔드 API 나오면 이 파일을 지우고 getPerformances()로 바꾸기
// 화면 확인용 임시 데이터 (시간은 지어낸 값)
export const mockPerformances: Performance[] = [
  {
    id: 1,
    festivalId: 1,
    performer: '가영이와 아이들',
    genre: '보컬',
    startTime: `${today}T14:00:00`,
    endTime: `${today}T14:20:00`,
  },
  {
    id: 2,
    festivalId: 1,
    performer: '오엠지졸',
    genre: '댄스',
    startTime: `${today}T14:30:00`,
    endTime: `${today}T14:50:00`,
  },
  {
    id: 3,
    festivalId: 1,
    performer: '무지개같은 아이들',
    genre: '밴드',
    startTime: `${today}T15:00:00`,
    endTime: `${today}T15:20:00`,
  },
]

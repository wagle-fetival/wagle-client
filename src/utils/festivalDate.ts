// 축제 날짜 관련 함수 (메인 화면 축제 카드, 동백제·체육대회 축제 홈에서 씀)
// 날짜는 'YYYY-MM-DD' 글자로 받음 (예: '2026-12-29'). 이 형식은 글자끼리 비교해도 날짜 순서와 같음

export type FestivalStatus = 'ongoing' | 'upcoming' | 'noDate' | 'ended'

// 한국 시간 기준 오늘 날짜 (컴퓨터 시간대가 달라도 한국 날짜). sv-SE는 'YYYY-MM-DD' 모양으로 나옴
export const getTodayInKorea = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())

// '2026-12-29' → '2026.12.29'
const toDotDate = (value: string) => value.replaceAll('-', '.')

// 화면에 보여줄 일시: 하루면 '2026.11.13', 여러 날이면 '2026.12.29 ~ 12.30'
export const formatFestivalDate = (startDate: string, endDate?: string) => {
  if (!endDate || endDate === startDate) return toDotDate(startDate)
  return `${toDotDate(startDate)} ~ ${toDotDate(endDate).slice(5)}` // 끝 날짜는 연도를 뺌
}

// 축제 상태: 오늘이 마지막 날과 같으면 아직 진행 중
export const getFestivalStatus = (
  startDate: string | null,
  endDate?: string,
  today = getTodayInKorea(),
): FestivalStatus => {
  if (!startDate) return 'noDate'
  if (today < startDate) return 'upcoming'
  return today <= (endDate ?? startDate) ? 'ongoing' : 'ended'
}

// 배지 글자: 'D-6', '진행 중', '종료', '일정 등록 전'
export const getDdayLabel = (
  startDate: string | null,
  endDate?: string,
  today = getTodayInKorea(),
) => {
  const status = getFestivalStatus(startDate, endDate, today)
  if (!startDate || status === 'noDate') return '일정 등록 전'
  if (status === 'ongoing') return '진행 중'
  if (status === 'ended') return '종료'

  const oneDay = 24 * 60 * 60 * 1000
  return `D-${Math.round((Date.parse(startDate) - Date.parse(today)) / oneDay)}`
}

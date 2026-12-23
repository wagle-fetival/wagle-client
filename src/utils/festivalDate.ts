// 축제 날짜 관련 함수 (메인 화면 축제 카드에서 씀)
// 날짜는 'YYYY-MM-DD' 글자로 받음 (예: '2026-12-29')

// '2026-12-29' → 그 날 0시의 Date (시간 차이 없이 날짜만 비교하려고 0시로 맞춤)
const toDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// '2026-12-29' → '2026.12.29'
const toDotDate = (value: string) => value.replaceAll('-', '.')

// 화면에 보여줄 일시: 하루면 '2026.11.13', 여러 날이면 '2026.12.29 ~ 12.30'
export const formatFestivalDate = (startDate: string, endDate?: string) => {
  if (!endDate || endDate === startDate) return toDotDate(startDate)
  return `${toDotDate(startDate)} ~ ${toDotDate(endDate).slice(5)}` // 끝 날짜는 연도를 뺌
}

// 오른쪽 위 배지 글자: 시작 전 'D-6', 축제 기간 중 'D-DAY', 끝났으면 '종료'
export const getDdayLabel = (startDate: string, endDate?: string, today = new Date()) => {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate()) // 오늘 0시
  const oneDay = 24 * 60 * 60 * 1000
  const daysLeft = Math.round((toDate(startDate).getTime() - base.getTime()) / oneDay)
  const daysAfterEnd = Math.round(
    (base.getTime() - toDate(endDate ?? startDate).getTime()) / oneDay,
  )

  if (daysLeft > 0) return `D-${daysLeft}`
  if (daysAfterEnd > 0) return '종료'
  return 'D-DAY'
}

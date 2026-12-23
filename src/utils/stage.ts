import type { Performance } from '../types/performance'

// 공연 하나의 지금 상태: 끝남 / 공연 중 / 예정(시작까지 남은 분)
export type StageStatus =
  { kind: 'ended' } | { kind: 'live' } | { kind: 'upcoming'; minutesLeft: number }

// 지금 시각(now)과 공연 시작·끝 시간을 비교해서 상태를 정함
export const getStageStatus = (performance: Performance, now: Date): StageStatus => {
  const start = new Date(performance.startTime).getTime()
  const end = new Date(performance.endTime).getTime()
  const current = now.getTime()

  if (current >= end) return { kind: 'ended' }
  if (current >= start) return { kind: 'live' }
  // 남은 분은 올림 (30초 남아도 '1분 뒤')
  return { kind: 'upcoming', minutesLeft: Math.ceil((start - current) / 60_000) }
}

// 남은 분을 글자로: 45 → '45분', 80 → '1시간 20분', 120 → '2시간'
export const formatMinutesLeft = (minutes: number) => {
  if (minutes < 60) return `${minutes}분`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours}시간` : `${hours}시간 ${rest}분`
}

// 장소 이름의 앞뒤 공백을 뺌. null이거나 빈 글자면 '' → 장소를 숨김 (예전 로직 그대로)
export const getLocation = (performance: Performance) => performance.locationName?.trim() ?? ''

// 소개 줄: '밴드 · 금봉관 강당' (장르가 null이거나 장소가 비면 그 부분만 빠짐)
export const getStageDetail = (performance: Performance) =>
  [performance.genre, getLocation(performance)].filter(Boolean).join(' · ')

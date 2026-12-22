// 서버가 준 날짜 글자가 오늘인지 확인 (예: '2026-12-21T14:00:00')
export const isToday = (dateTime: string) =>
  new Date(dateTime).toDateString() === new Date().toDateString()

// 날짜 글자에서 시간만 꺼내기 (예: '14:00')
export const formatTime = (dateTime: string) =>
  new Date(dateTime).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

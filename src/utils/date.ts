// 서버가 준 날짜 글자가 오늘인지 확인 (예: '2026-12-21T14:00:00')
export const isToday = (dateTime: string) =>
  new Date(dateTime).toDateString() === new Date().toDateString()

// 날짜에서 시간만 꺼내기 (예: '14:00'). 서버 글자와 Date 둘 다 받음
export const formatTime = (dateTime: string | Date) =>
  new Date(dateTime).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

// 날짜를 '12월 23일 수요일' 모양으로
export const formatMonthDayWeekday = (date: Date) =>
  date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })

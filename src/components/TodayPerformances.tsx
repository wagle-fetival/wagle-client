import { usePerformances } from '../hooks/usePerformances'
import { isToday } from '../utils/date'
import PerformanceList from './PerformanceList'

// 오늘의 공연: 불러오는 중 / 에러 / 축제 없음 / 빈 목록 / 공연 목록 중 하나를 보여줌
function TodayPerformances() {
  const { state, retry } = usePerformances('동백제')

  // 1. 불러오는 중: 회색 줄 3개가 깜빡임 (animate-pulse)
  if (state.status === 'loading') {
    return (
      <div role="status" className="mt-6 animate-pulse space-y-5 py-4">
        <span className="sr-only">공연 정보를 불러오는 중이에요</span>
        {[1, 2, 3].map((number) => (
          <div key={number} className="flex gap-8 md:gap-20">
            <div className="h-8 w-16 rounded-full bg-wagle-line/50 md:h-11 md:w-32" />
            <div className="h-8 w-1/2 rounded-full bg-wagle-line/50 md:h-11" />
          </div>
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="py-12 text-center text-wagle-muted">
        <p>공연 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 3. 동백제가 서버에 아직 없음
  if (state.status === 'noFestival') {
    return <p className="py-12 text-center text-wagle-muted">공연 정보가 아직 없어요.</p>
  }

  // 오늘 공연만 골라서(filter) 시작 시간이 빠른 순서로 정렬(sort)
  const todayPerformances = state.performances
    .filter((performance) => isToday(performance.startTime))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  // 4. 보여줄 공연이 없음: 전체가 비었는지, 오늘만 없는지에 따라 문구가 다름
  if (todayPerformances.length === 0) {
    return (
      <p className="py-12 text-center text-wagle-muted">
        {state.performances.length === 0
          ? '아직 등록된 공연이 없어요.'
          : '오늘은 예정된 공연이 없어요.'}
      </p>
    )
  }

  // 5. 성공
  return <PerformanceList performances={todayPerformances} />
}

export default TodayPerformances

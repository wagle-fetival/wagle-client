import { usePerformances } from '../hooks/usePerformances'
import PerformanceList from './PerformanceList'

// 빈 화면: 흰 상자 안에 갈색 제목 + 회색 설명
function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-wg-border bg-white px-6 py-12 text-center">
      <p className="text-[15px] font-bold text-wg-primary">{title}</p>
      <p className="text-wg-sub">{description}</p>
    </div>
  )
}

type PerformanceSectionProps = {
  festivalName?: string // 어느 축제의 공연인지 (안 적으면 동백제)
}

// 공연 팀: 불러오는 중 / 에러 / 축제 없음 / 빈 목록 / 팀 카드 목록 중 하나를 보여줌
// 동백제(/performances)와 체육대회(/sports/performances)가 같이 씀
function PerformanceSection({ festivalName = '동백제' }: PerformanceSectionProps) {
  const { state, retry } = usePerformances(festivalName) // 이 축제의 공연만 조회

  // 1. 불러오는 중: 회색 카드 4개가 깜빡임 (부스 목록과 같은 모양)
  if (state.status === 'loading') {
    return (
      <div role="status" className="grid animate-pulse gap-4.75 md:grid-cols-2">
        <span className="sr-only">공연 정보를 불러오는 중이에요</span>
        {[1, 2, 3, 4].map((number) => (
          <div key={number} className="h-30 rounded-xl bg-wg-gray" />
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>공연 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 3. 동백제가 서버에 아직 없음
  if (state.status === 'noFestival') {
    return (
      <EmptyState
        title="공연 정보가 아직 없어요"
        description="공연 팀이 정해지면 여기에서 알려 드릴게요."
      />
    )
  }

  // 4. 등록된 공연이 없음
  if (state.performances.length === 0) {
    return (
      <EmptyState
        title="아직 등록된 공연 팀이 없어요"
        description="공연 팀이 등록되면 여기에서 소개해 드릴게요."
      />
    )
  }

  // 5. 성공: 시간으로 거르거나 정렬하지 않고 서버가 준 그대로 보여줌
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline gap-1.75 text-xl font-bold tracking-[-0.01em] text-wg-primary">
        무대에 오르는 팀
        <span className="text-sm font-semibold text-wg-sub">{state.performances.length}팀</span>
      </h2>
      <PerformanceList performances={state.performances} />
    </section>
  )
}

export default PerformanceSection

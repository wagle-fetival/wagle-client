import { usePerformances } from '../hooks/usePerformances'
import type { Performance } from '../types/performance'
import { formatTime, isToday } from '../utils/date'
import { formatMinutesLeft, getLocation, getStageStatus } from '../utils/stage'
import PerformanceList from './PerformanceList'

type TodayPerformancesProps = {
  now: Date // 지금 시각 (페이지에서 30초마다 새로 받음)
}

// 빈 화면: 흰 상자 안에 갈색 제목 + 회색 설명
function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-wg-border bg-white px-6 py-12 text-center">
      <p className="text-[15px] font-bold text-wg-primary">{title}</p>
      <p className="text-wg-sub">{description}</p>
    </div>
  )
}

// '15:00 ~ 15:20 · 금봉관 강당' 처럼 시간 뒤에 장소를 붙임 (장소가 없으면 시간만)
const withLocation = (time: string, performance: Performance) => {
  const location = getLocation(performance)
  return location ? `${time} · ${location}` : time
}

type StageCardsProps = {
  live?: Performance // 지금 공연 중인 무대 (없으면 쉬는 시간)
  next?: Performance // 다음 무대 (없으면 남은 무대 없음)
  now: Date
}

// 지금 무대(진한 갈색 카드) + 다음 무대(흰 카드). 좁은 화면에서는 위아래로
function StageCards({ live, next, now }: StageCardsProps) {
  const nextStatus = next ? getStageStatus(next, now) : null

  return (
    <section aria-label="지금 무대와 다음 무대" className="flex flex-wrap gap-5">
      <div className="flex min-w-0 flex-[2_1_357px] flex-col gap-2.5 rounded-lg bg-wg-primary-dark p-6.75 text-white">
        <strong className="text-wg-gold">지금 무대</strong>
        {live ? (
          <>
            <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.01em]">
              {live.performer}
            </h2>
            <p className="leading-[1.6]">
              {/* 장르가 있으면 첫 줄에 */}
              {live.genre && (
                <>
                  {live.genre}
                  <br />
                </>
              )}
              {withLocation(`${formatTime(live.startTime)} ~ ${formatTime(live.endTime)}`, live)}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.01em]">쉬는 시간</h2>
            <p className="leading-[1.6]">지금은 공연 중인 무대가 없어요</p>
          </>
        )}
      </div>

      <div className="flex min-w-0 flex-[1_1_238px] flex-col gap-2.5 rounded-xl border border-wg-border bg-white p-6.75">
        <strong className="text-wg-accent">다음 무대</strong>
        {next && nextStatus?.kind === 'upcoming' ? (
          <>
            <h2 className="text-[22px] leading-[1.2] font-bold tracking-[-0.01em] text-wg-primary">
              {next.performer}
            </h2>
            <p className="leading-[1.6] text-wg-sub">
              공연 시작까지 {formatMinutesLeft(nextStatus.minutesLeft)} 남았어요
              <br />
              {withLocation(formatTime(next.startTime), next)}
            </p>
          </>
        ) : (
          <p className="leading-[1.6] text-wg-sub">오늘 남은 무대가 없어요</p>
        )}
      </div>
    </section>
  )
}

// 오늘의 공연: 불러오는 중 / 에러 / 축제 없음 / 빈 목록 / 공연 목록 중 하나를 보여줌
function TodayPerformances({ now }: TodayPerformancesProps) {
  const { state, retry } = usePerformances('동백제')

  // 1. 불러오는 중: 카드 2개 + 줄 3개 자리가 깜빡임 (animate-pulse)
  if (state.status === 'loading') {
    return (
      <div role="status" className="flex animate-pulse flex-col gap-5">
        <span className="sr-only">공연 정보를 불러오는 중이에요</span>
        <div className="flex flex-wrap gap-5">
          <div className="h-47 flex-[2_1_357px] rounded-lg bg-wg-gray" />
          <div className="h-47 flex-[1_1_238px] rounded-xl bg-wg-gray" />
        </div>
        {[1, 2, 3].map((number) => (
          <div key={number} className="h-14 rounded-lg bg-wg-gray" />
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
        description="공연 순서가 정해지면 여기에서 알려 드릴게요."
      />
    )
  }

  // 오늘 공연만 골라서(filter) 시작 시간이 빠른 순서로 정렬(sort)
  const todayPerformances = state.performances
    .filter((performance) => isToday(performance.startTime))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  // 4. 보여줄 공연이 없음: 전체가 비었는지, 오늘만 없는지에 따라 문구가 다름
  if (todayPerformances.length === 0) {
    return state.performances.length === 0 ? (
      <EmptyState
        title="아직 등록된 공연이 없어요"
        description="공연이 등록되면 시간 순서대로 보여 드릴게요."
      />
    ) : (
      <EmptyState
        title="오늘은 예정된 공연이 없어요"
        description="공연이 있는 날 이 화면에서 순서를 확인할 수 있어요."
      />
    )
  }

  // 5. 성공: 지금 공연 중인 첫 무대, 아직 시작 안 한 첫 무대를 찾음
  const live = todayPerformances.find((p) => getStageStatus(p, now).kind === 'live')
  const next = todayPerformances.find((p) => getStageStatus(p, now).kind === 'upcoming')

  return (
    <>
      <StageCards live={live} next={next} now={now} />
      <section className="flex flex-col gap-1.75">
        <h2 className="text-xl font-bold tracking-[-0.01em] text-wg-primary">오늘의 순서</h2>
        <PerformanceList performances={todayPerformances} now={now} />
      </section>
    </>
  )
}

export default TodayPerformances

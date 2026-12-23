import type { Performance } from '../types/performance'
import { formatTime } from '../utils/date'
import { formatMinutesLeft, getStageDetail, getStageStatus, type StageStatus } from '../utils/stage'

type PerformanceListProps = {
  performances: Performance[] // 화면에 보여줄 공연들 (시간 순서로 정렬된 상태)
  now: Date // 지금 시각 (상태 계산용)
}

// 가운데 점 모양: 끝남(회색 꽉 찬 점) / 공연 중(큰 갈색 점) / 예정(흰 점 + 갈색 테두리)
const DOT_STYLE: Record<StageStatus['kind'], string> = {
  ended: 'size-2.5 border-wg-outline bg-wg-outline',
  live: 'size-3.5 border-wg-primary bg-wg-primary',
  upcoming: 'size-2.5 border-wg-primary bg-white',
}

// 오른쪽 상태 글자: 종료 / 지금 공연 중(배지) / N분 뒤
function StatusLabel({ status }: { status: StageStatus }) {
  if (status.kind === 'ended') {
    return <span className="text-[13px] font-bold text-wg-sub">종료</span>
  }
  if (status.kind === 'live') {
    return (
      <span className="inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold whitespace-nowrap text-wg-primary">
        지금 공연 중
      </span>
    )
  }
  return (
    <span className="text-[13px] font-bold whitespace-nowrap text-wg-primary">
      {formatMinutesLeft(status.minutesLeft)} 뒤
    </span>
  )
}

// 오늘의 순서 (시안 Timeline.html): 시간 | 세로선·점 | 팀 이름·소개 + 상태
function PerformanceList({ performances, now }: PerformanceListProps) {
  return (
    <ol>
      {performances.map((performance, index) => {
        const status = getStageStatus(performance, now)
        const isEnded = status.kind === 'ended'
        const isLast = index === performances.length - 1
        const detail = getStageDetail(performance)

        return (
          // 세 칸: 시간 78px, 선 34px, 나머지
          <li
            key={performance.id}
            className="grid grid-cols-[78px_34px_minmax(0,1fr)] items-center gap-1.75"
          >
            <time
              dateTime={performance.startTime}
              className={`text-xl font-bold tracking-[-0.01em] ${isEnded ? 'text-wg-sub' : 'text-wg-primary'}`}
            >
              {formatTime(performance.startTime)}
            </time>

            {/* 가운데: 점에서 아래로 이어지는 세로선 (마지막 공연은 선 없음) */}
            <span
              aria-hidden="true"
              className="relative flex items-center justify-center self-stretch"
            >
              {!isLast && (
                <span className="absolute top-1/2 left-1/2 -ml-px h-full w-0.5 bg-wg-line" />
              )}
              <span className={`relative rounded-full border-2 ${DOT_STYLE[status.kind]}`} />
            </span>

            {/* 오른쪽: 팀 이름·소개 + 상태 (좁으면 상태가 아래로 내려감) */}
            <div className="flex flex-wrap items-center justify-between gap-x-4.25 gap-y-1.75 border-b border-wg-line py-4.25">
              <div className="flex min-w-0 flex-col gap-0.75">
                <h3
                  className={`text-[15px] font-bold tracking-[-0.025em] ${isEnded ? 'text-wg-sub' : 'text-wg-text'}`}
                >
                  {performance.performer}
                </h3>
                {detail && <p className="text-[13px] text-wg-sub">{detail}</p>}
              </div>
              <StatusLabel status={status} />
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default PerformanceList

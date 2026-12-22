import type { Performance } from '../types/performance'
import { formatTime } from '../utils/date'

type PerformanceListProps = {
  performances: Performance[] // 화면에 보여줄 공연들
}

// 공연 목록: 한 줄에 장르 + 팀 이름 + 시작 시간
function PerformanceList({ performances }: PerformanceListProps) {
  return (
    <ul className="mt-6">
      {performances.map((performance) => (
        <li key={performance.id} className="flex">
          {/* 왼쪽: 장르. 장르가 없으면 빈칸만 남겨서 세로선 위치를 맞춤 */}
          <div className="flex w-20 shrink-0 items-center pr-4 md:w-46 md:pr-14">
            {performance.genre && (
              <span className="w-full rounded-full bg-wagle-butter py-1 text-center text-sm font-bold text-wagle-brown-dark md:py-2 md:text-xl">
                {performance.genre}
              </span>
            )}
          </div>
          {/* 오른쪽: 줄마다 있는 왼쪽 테두리가 이어져서 긴 세로선처럼 보임 */}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 border-l-2 border-wagle-brown py-4 pl-4 md:py-5 md:pl-8">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-wagle-gold" />
            <strong className="min-w-0 text-lg text-wagle-clay md:text-3xl">
              {performance.performer}
            </strong>
            <time
              dateTime={performance.startTime}
              className="text-sm text-wagle-muted md:text-base"
            >
              {formatTime(performance.startTime)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default PerformanceList

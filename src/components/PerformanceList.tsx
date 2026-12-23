import type { Performance } from '../types/performance'

type PerformanceListProps = {
  performances: Performance[] // 보여줄 공연 팀 (순서 없이 받은 그대로)
}

// 작은 이름표 (장르): 부스 카드 이름표와 같은 모양
const BADGE =
  'inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold whitespace-nowrap text-wg-primary'

// 장소 이름의 앞뒤 공백을 뺌. null이거나 빈 글자면 '' → 장소를 숨김 (예전 로직 그대로)
const getLocation = (performance: Performance) => performance.locationName?.trim() ?? ''

// 공연 팀 카드 목록 (부스 카드와 같은 모양): 넓으면 2칸, 좁으면 1칸
function PerformanceList({ performances }: PerformanceListProps) {
  return (
    <ul className="grid gap-4.75 md:grid-cols-2">
      {performances.map((performance) => {
        const location = getLocation(performance)

        return (
          <li
            key={performance.id}
            className="flex flex-col gap-3 rounded-xl border border-wg-border bg-white px-6 py-5.5"
          >
            {/* 장르가 null이면 이름표를 숨김 */}
            {performance.genre && (
              <div className="flex flex-wrap gap-1.25">
                <span className={BADGE}>{performance.genre}</span>
              </div>
            )}
            <h3 className="text-[19px] font-bold tracking-[-0.01em] text-wg-primary">
              {performance.performer}
            </h3>
            {/* 장소가 있을 때만: 위치 아이콘 + 장소 이름 */}
            {location && (
              <p className="flex items-center gap-1.25 text-wg-sub">
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0"
                >
                  <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
                {location}
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default PerformanceList

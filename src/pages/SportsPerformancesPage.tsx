import { Link } from 'react-router-dom'

import FestivalLayout from '../components/FestivalLayout'
import PerformanceSection from '../components/PerformanceSection'
import SportsSidebar from '../components/SportsSidebar'

// 체육대회 공연 팀 페이지 (동백제 공연 팀과 같은 모양): /sports/performances
// 팀 결정: 공연 시간·순서는 보여주지 않고 팀만 소개함 (시안의 "공연 순서" → "공연 팀")
function SportsPerformancesPage() {
  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="performances" />}>
      {/* 다른 체육대회 페이지와 같은 여백: 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        {/* 제목 + 오른쪽 등록 버튼 (좁으면 버튼이 아래 오른쪽으로) */}
        <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3.5">
          <div className="flex min-w-0 flex-col gap-1.25">
            <span className="font-bold text-wg-accent">체육대회</span>
            <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
              공연 팀
            </h1>
            <p className="leading-[1.6] text-wg-sub">체육대회 무대에 오르는 팀을 소개해요.</p>
          </div>
          <Link
            to="/sports/performances/new"
            className="ml-auto inline-flex min-h-10.25 items-center justify-center gap-1.75 rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary"
          >
            {/* 더하기 아이콘 */}
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            공연 등록
          </Link>
        </div>

        <PerformanceSection festivalName="체육대회" />
      </div>
    </FestivalLayout>
  )
}

export default SportsPerformancesPage

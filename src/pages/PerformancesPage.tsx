import { Link } from 'react-router-dom'

import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import PerformanceSection from '../components/PerformanceSection'

// 동백제 공연 팀 페이지 (시안 Timeline.html 스타일)
// 공연 시간은 자주 바뀌어서 시간·순서는 보여주지 않고 팀만 소개함
function PerformancesPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="performances" />}>
      {/* 동백제 축제 홈과 같은 여백: 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        {/* 제목 + 오른쪽 신청 버튼 (좁으면 버튼이 아래 오른쪽으로) */}
        <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3.5">
          <div className="flex min-w-0 flex-col gap-1.25">
            <span className="font-bold text-wg-accent">동백제</span>
            <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
              공연 팀
            </h1>
            <p className="leading-[1.6] text-wg-sub">동백제 무대에 오르는 팀을 소개해요.</p>
          </div>
          {/* 시안의 "공연 등록" 자리: 팀원(#24)이 만든 공연 신청 페이지로 */}
          <Link
            to="/performance-apply"
            className="ml-auto inline-flex min-h-10.25 items-center justify-center gap-1.75 rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary"
          >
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
            공연 신청하기
          </Link>
        </div>

        <PerformanceSection />
      </div>
    </FestivalLayout>
  )
}

export default PerformancesPage

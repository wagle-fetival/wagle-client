import { Link } from 'react-router-dom'

import FestivalLayout from '../components/FestivalLayout'
import SportResults from '../components/SportResults'
import SportsSidebar from '../components/SportsSidebar'
import { formatFestivalDate } from '../utils/festivalDate'
import { findUpcomingFestival } from '../utils/festivals'

// 체육대회 소개·일정 (메인 "다가오는 축제" 카드와 같은 값)
const sports = findUpcomingFestival('체육대회')

// 버튼 모양 (동백제 축제 홈과 같음): 진한 갈색 / 흰 테두리
const PRIMARY_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white'
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary'

// 체육대회 축제 홈 (시안 SportHome.html): /sports
// 팀 결정: 시안의 "공연 순서" 버튼은 "공연 팀 보기"로 부름
function SportsHomePage() {
  // "2026.10.20, 운동장" (없는 값은 빼고 이어 붙임). 지금은 날짜·장소가 없어서 빈 글자 → 줄을 숨김
  const schedule = [
    sports?.startDate && formatFestivalDate(sports.startDate, sports.endDate),
    sports?.place,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="home" />}>
      {/* 동백제 축제 홈과 같은 여백: 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        {/* 축제 소개: 넓으면 왼쪽 글 + 오른쪽 버튼, 좁으면 위아래로 */}
        <section className="flex flex-wrap items-end justify-between gap-x-8.5 gap-y-5 pb-3">
          <div className="flex min-w-0 flex-1 basis-89.25 flex-col gap-1.75">
            <span className="font-bold text-wg-accent">GSM 축제</span>
            {/* 제목: 화면 폭에 따라 31px ~ 41px */}
            <h1 className="font-wg-display text-[clamp(31px,3.4vw,41px)] leading-[1.2] font-bold tracking-[-0.005em] text-wg-primary">
              체육대회
            </h1>
            <p className="text-[15px] leading-[1.6]">{sports?.intro}</p>
            {schedule && <p className="text-wg-sub">{schedule}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/sports/bracket" className={PRIMARY_BUTTON}>
              대진표 보기
            </Link>
            <Link to="/sports/performances" className={OUTLINE_BUTTON}>
              공연 팀 보기
            </Link>
          </div>
        </section>

        {/* 종목별 결과: 제목 + 오른쪽 "대진표 보기" 글자 링크 */}
        <section className="flex flex-col gap-3.5">
          <div className="flex min-h-9.25 items-center justify-between gap-3.5">
            <h2 className="text-lg font-bold tracking-[-0.01em] text-wg-primary">종목별 결과</h2>
            <Link
              to="/sports/bracket"
              className="inline-flex min-h-9.25 items-center text-[13px] font-semibold hover:text-wg-primary"
            >
              대진표 보기
            </Link>
          </div>
          <SportResults />
        </section>
      </div>
    </FestivalLayout>
  )
}

export default SportsHomePage

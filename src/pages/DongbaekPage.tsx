import { Link, Navigate, useSearchParams } from 'react-router-dom'

import BoothSection from '../components/BoothSection'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import { formatFestivalDate, getDdayLabel } from '../utils/festivalDate'
import { findUpcomingFestival } from '../utils/festivals'

// 동백제 일정·장소 (메인 "다가오는 축제" 카드와 같은 값)
const dongbaek = findUpcomingFestival('동백제')

// 동백제 축제 홈 (시안 DongHome.html): /dongbaek
function DongbaekPage() {
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기

  // 예전 학년 링크(/dongbaek?grade=1)는 부스 보기의 그 학년 탭으로 보냄
  if (searchParams.has('grade')) {
    return <Navigate to={`/dongbaek/booths?${searchParams}`} replace />
  }

  // D-day는 날짜가 있을 때만 (끝났으면 '종료')
  const dday = dongbaek?.startDate ? getDdayLabel(dongbaek.startDate, dongbaek.endDate) : null
  // "2026.11.13, 각 반 및 금봉관 2층 강당" (없는 값은 빼고 이어 붙임)
  const schedule = [
    dongbaek?.startDate && formatFestivalDate(dongbaek.startDate, dongbaek.endDate),
    dongbaek?.place,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="home" />}>
      {/* 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        {/* 축제 소개: 넓으면 왼쪽 글 + 오른쪽 버튼, 좁으면 위아래로 */}
        <section className="flex flex-wrap items-end justify-between gap-x-8.5 gap-y-5 pb-3">
          <div className="flex min-w-0 flex-1 basis-89.25 flex-col gap-1.75">
            <div className="flex items-center gap-2">
              <span className="font-bold text-wg-accent">GSM 축제</span>
              {/* D-day 배지: 끝난 축제는 회색 (메인 카드와 같은 모양) */}
              {dday && (
                <span
                  className={`inline-flex h-5.75 items-center rounded-wg-badge px-2 text-[13px] font-semibold whitespace-nowrap ${dday === '종료' ? 'bg-wg-gray text-wg-sub' : 'bg-wg-tint text-wg-primary'}`}
                >
                  {dday}
                </span>
              )}
            </div>
            {/* 제목: 화면 폭에 따라 31px ~ 41px */}
            <h1 className="font-wg-display text-[clamp(31px,3.4vw,41px)] leading-[1.2] font-bold tracking-[-0.005em] text-wg-primary">
              동백제
            </h1>
            <p className="text-[15px] leading-[1.6]">{dongbaek?.intro}</p>
            {schedule && <p className="text-wg-sub">{schedule}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            {/* 학년을 고르지 않은 전체 부스 보기로 이동 */}
            <Link
              to="/dongbaek/booths"
              className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white"
            >
              부스 보기
            </Link>
            <Link
              to="/performances"
              className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary"
            >
              공연 팀 보기
            </Link>
          </div>
        </section>

        {/* 홈에서는 항상 전체 부스를 보여줌 */}
        <BoothSection grade={null} />
      </div>
    </FestivalLayout>
  )
}

export default DongbaekPage

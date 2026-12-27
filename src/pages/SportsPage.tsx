import FestivalLayout from '../components/FestivalLayout'
import SportsHallOfFame from '../components/SportsHallOfFame'
import SportsSidebar from '../components/SportsSidebar'

// 체육대회 명예의 전당 페이지 (시안 SportHallOfFame.html): /sports/hall-of-fame
// 종목별 1등 팀과 참가 팀을 보여줌 (축제 홈은 /sports, 대진표는 /sports/bracket)
function SportsPage() {
  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="hallOfFame" />}>
      {/* 동백제·공연 페이지와 같은 여백: 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">체육대회</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            명예의 전당
          </h1>
          {/* 시안 문구의 오타("선수을")만 고침 */}
          <p className="leading-[1.6] text-wg-sub">체육대회를 빛낸 반과 선수를 기록해요.</p>
        </div>

        <SportsHallOfFame />
      </div>
    </FestivalLayout>
  )
}

export default SportsPage

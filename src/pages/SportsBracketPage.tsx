import { useSearchParams } from 'react-router-dom'

import BracketBoard from '../components/BracketBoard'
import FestivalLayout from '../components/FestivalLayout'
import SportTabs from '../components/SportTabs'
import SportsSidebar from '../components/SportsSidebar'
import { toSportKey } from '../utils/sports'

// 체육대회 대진표 페이지 (시안 Bracket.html): 제목 + 종목 버튼 + 대진표
// /sports/bracket (축구), ?sport=basketball (농구), ?sport=dodgeball (피구)
function SportsBracketPage() {
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const sport = toSportKey(searchParams.get('sport'))

  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="bracket" />}>
      {/* 명예의 전당 페이지와 같은 여백: 위 38px(좁은 화면 28px), 덩어리 사이 28px */}
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">체육대회</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            대진표
          </h1>
          <p className="leading-[1.6] text-wg-sub">종목을 고르면 지금까지의 경기 결과가 보여요.</p>
        </div>

        <SportTabs active={sport} />
        <BracketBoard sport={sport} />
      </div>
    </FestivalLayout>
  )
}

export default SportsBracketPage

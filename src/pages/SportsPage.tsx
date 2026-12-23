import { useSearchParams } from 'react-router-dom'

import BracketBoard from '../components/BracketBoard'
import FestivalLayout from '../components/FestivalLayout'
import Hero from '../components/Hero'
import SportTabs from '../components/SportTabs'
import SportsSidebar from '../components/SportsSidebar'
import { toSportKey } from '../utils/sports'

// 체육대회 메인 페이지: 배너 + 종목 탭 + 대진표
// /sports (축구), /sports?sport=basketball (농구), /sports?sport=dodgeball (피구)
function SportsPage() {
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const sport = toSportKey(searchParams.get('sport'))

  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="bracket" />}>
      <Hero title="대진표" subtitle="GSM 축제 - 학교 축제" />

      {/* -mt-4 md:-mt-12: 배너 아래 여백을 디자인처럼 좁게 줄임 */}
      <div className="-mt-4 space-y-4 md:-mt-12">
        <SportTabs active={sport} />
        <BracketBoard sport={sport} />
      </div>
    </FestivalLayout>
  )
}

export default SportsPage

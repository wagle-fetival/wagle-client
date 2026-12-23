import BracketBoard from '../components/BracketBoard'
import FestivalLayout from '../components/FestivalLayout'
import Hero from '../components/Hero'
import SportsSidebar from '../components/SportsSidebar'

// 체육대회 메인 페이지: 배너 + 종목별 대진표 (/sports)
function SportsPage() {
  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="bracket" />}>
      <Hero title="대진표" subtitle="GSM 축제 - 학교 축제" />

      {/* -mt-4 md:-mt-12: 배너 아래 여백을 디자인처럼 좁게 줄임 */}
      <div className="-mt-4 md:-mt-12">
        <BracketBoard />
      </div>
    </FestivalLayout>
  )
}

export default SportsPage

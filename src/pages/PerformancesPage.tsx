import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import Hero from '../components/Hero'
import TodayPerformances from '../components/TodayPerformances'

// 동백제 공연정보 페이지
function PerformancesPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="performances" />}>
      <Hero title="공연정보" subtitle="GSM 축제 - 학교 축제" />

      {/* md:-mt-9: 배너 아래 여백을 디자인처럼 좁게 줄임 */}
      <section className="rounded-2xl bg-white p-5 shadow-card md:-mt-9 md:px-[8%] md:py-8">
        <h2 className="rounded-full bg-wagle-cream py-3 text-center text-xl font-bold shadow-sm md:text-3xl">
          오늘의 공연 <span aria-hidden="true">🎤</span>
        </h2>
        <TodayPerformances />
      </section>

      <section className="mt-8 rounded-2xl border border-wagle-brown bg-wagle-cream p-5">
        <h2 className="font-bold text-brown-dark">공연 관람 안내</h2>
        <p className="mt-1 text-sm">질서를 지키며 입장 부탁드리고, 좌석은 선착순으로 운영됩니다.</p>
      </section>
    </FestivalLayout>
  )
}

export default PerformancesPage

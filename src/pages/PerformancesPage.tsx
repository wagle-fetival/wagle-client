import BottomNav from '../components/BottomNav'
import FestivalSidebar from '../components/FestivalSidebar'
import Header from '../components/Header'
import Hero from '../components/Hero'
import PerformanceList from '../components/PerformanceList'
import { isToday } from '../utils/date'
import { mockPerformances } from '../utils/mockPerformances'

// 동백제 공연정보 페이지
function PerformancesPage() {
  // TODO: 백엔드 API 나오면 임시 데이터 대신 getPerformances() 결과를 쓰고, 동백제 공연만 고르기
  // 오늘 공연만 골라서(filter) 시작 시간이 빠른 순서로 정렬(sort)
  const todayPerformances = mockPerformances
    .filter((performance) => isToday(performance.startTime))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <div className="flex min-h-screen flex-col bg-wagle-paper text-wagle-brown">
      <Header active="dongbaek" />

      <div className="flex flex-1">
        <FestivalSidebar />

        {/* min-w-0: 내용이 길어도 화면 밖으로 넘치지 않게 함 */}
        <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-[5%] pb-28 lg:px-14">
          <Hero title="공연정보" subtitle="GSM 축제 - 학교 축제" />

          {/* md:-mt-9: 배너 아래 여백을 디자인처럼 좁게 줄임 */}
          <section className="rounded-2xl bg-white p-5 shadow-card md:-mt-9 md:px-[8%] md:py-8">
            <h2 className="rounded-full bg-wagle-cream py-3 text-center text-xl font-bold shadow-sm md:text-3xl">
              오늘의 공연 <span aria-hidden="true">🎤</span>
            </h2>
            <PerformanceList performances={todayPerformances} />
          </section>

          <section className="mt-8 rounded-2xl border border-wagle-brown bg-wagle-cream p-5">
            <h2 className="font-bold text-brown-dark">공연 관람 안내</h2>
            <p className="mt-1 text-sm">
              질서를 지키며 입장 부탁드리고, 좌석은 선착순으로 운영됩니다.
            </p>
          </section>
        </main>
      </div>

      <BottomNav active="dongbaek" />
    </div>
  )
}

export default PerformancesPage

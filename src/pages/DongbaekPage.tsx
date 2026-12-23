import { useSearchParams } from 'react-router-dom'

import BoothSection from '../components/BoothSection'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import type { Grade } from '../types/booth'

// 주소의 ?grade= 값을 학년으로 바꾸기 (1, 2, 3이 아니면 전체 보기)
const toGrade = (value: string | null): Grade | null =>
  value === '1' || value === '2' || value === '3' ? (Number(value) as Grade) : null

// 동백제 축제 홈 (시안 DongHome.html): /dongbaek (전체 부스), /dongbaek?grade=1 (1학년 부스)
function DongbaekPage() {
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const grade = toGrade(searchParams.get('grade'))

  return (
    <FestivalLayout
      festival="dongbaek"
      sidebar={<FestivalSidebar active={grade ? `grade-${grade}` : 'booths'} />}
    >
      <div className="flex flex-col gap-8 pb-8 text-sm break-keep text-wg-text">
        <section className="flex flex-col items-start gap-1.5">
          <span className="text-[13px] font-bold text-wg-primary">소마고 축제</span>
          <h1 className="font-wg-display text-4xl leading-[1.3] font-bold tracking-[-0.02em] text-wg-text">
            동백제
          </h1>
          <p className="text-base leading-[1.5] text-wg-sub">GSM 축제 - 학교 축제</p>
        </section>

        {/* key: 학년이 바뀌면 목록을 새로 만들어서 '불러오는 중'부터 다시 보여줌 */}
        <BoothSection key={grade ?? 'all'} grade={grade} />
      </div>
    </FestivalLayout>
  )
}

export default DongbaekPage

import { useSearchParams } from 'react-router-dom'

import BoothSection from '../components/BoothSection'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import Hero from '../components/Hero'
import type { Grade } from '../types/booth'

// 주소의 ?grade= 값을 학년으로 바꾸기 (1, 2, 3이 아니면 전체 보기)
const toGrade = (value: string | null): Grade | null =>
  value === '1' || value === '2' || value === '3' ? (Number(value) as Grade) : null

// 동백제 메인 페이지: /dongbaek (전체 부스), /dongbaek?grade=1 (1학년 부스)
function DongbaekPage() {
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const grade = toGrade(searchParams.get('grade'))

  return (
    <FestivalLayout
      festival="dongbaek"
      sidebar={<FestivalSidebar active={grade ? `grade-${grade}` : 'booths'} />}
    >
      <Hero title="동백제" subtitle="GSM 축제 - 학교 축제" />
      {/* key: 학년이 바뀌면 목록을 새로 만들어서 '불러오는 중'부터 다시 보여줌 */}
      <BoothSection key={grade ?? 'all'} grade={grade} />
    </FestivalLayout>
  )
}

export default DongbaekPage

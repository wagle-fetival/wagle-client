import { useBooths } from '../hooks/useBooths'
import type { Booth, Grade } from '../types/booth'
import BoothCard from './BoothCard'

type BoothSectionProps = {
  grade: Grade | null // 보여줄 학년 (null이면 전체)
}

// 부스 카드 2열 (md:grid-cols-2: 넓은 화면에서 2열)
function BoothGrid({ booths }: { booths: Booth[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-x-16 md:gap-y-9">
      {booths.map((booth) => (
        <BoothCard key={booth.boothId} booth={booth} />
      ))}
    </div>
  )
}

// 전체 보기에서 학년별로 묶을 순서 (null: 학년이 정해지지 않은 부스)
const GROUPS: { grade: Grade | null; title: string }[] = [
  { grade: 1, title: '1학년' },
  { grade: 2, title: '2학년' },
  { grade: 3, title: '3학년' },
  { grade: null, title: '학년 미지정' },
]

// 동백제 부스 목록: 불러오는 중 / 에러 / 축제 없음 / 빈 목록 / 부스 목록 중 하나를 보여줌
function BoothSection({ grade }: BoothSectionProps) {
  const { state, retry } = useBooths('동백제', grade)

  // 1. 불러오는 중: 회색 카드 4개가 깜빡임 (animate-pulse)
  if (state.status === 'loading') {
    return (
      <div role="status" className="grid animate-pulse gap-6 md:grid-cols-2 md:gap-x-16 md:gap-y-9">
        <span className="sr-only">부스 정보를 불러오는 중이에요</span>
        {[1, 2, 3, 4].map((number) => (
          <div key={number} className="h-36 rounded-2xl bg-wagle-line/50" />
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="py-12 text-center text-wagle-muted">
        <p>부스 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 3. 동백제가 서버에 아직 없음
  if (state.status === 'noFestival') {
    return <p className="py-12 text-center text-wagle-muted">부스 정보가 아직 없어요.</p>
  }

  // 4. 부스가 하나도 없음
  if (state.booths.length === 0) {
    return (
      <p className="py-12 text-center text-wagle-muted">
        {grade ? `${grade}학년 부스가 아직 없어요.` : '아직 등록된 부스가 없어요.'}
      </p>
    )
  }

  // 5. 학년을 골랐으면 카드만 보여줌
  if (grade) return <BoothGrid booths={state.booths} />

  // 6. 전체 보기: 학년별로 제목을 달아 묶음 (부스가 없는 학년은 건너뜀)
  return (
    <div className="space-y-12">
      {GROUPS.map((group) => {
        const booths = state.booths.filter((booth) => booth.grade === group.grade)
        if (booths.length === 0) return null
        return (
          <section key={group.title}>
            <h2 className="mb-5 text-xl font-bold">{group.title}</h2>
            <BoothGrid booths={booths} />
          </section>
        )
      })}
    </div>
  )
}

export default BoothSection

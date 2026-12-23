import { useBooths } from '../hooks/useBooths'
import type { Booth, Grade } from '../types/booth'
import BoothCard from './BoothCard'

type BoothSectionProps = {
  grade: Grade | null // 보여줄 학년 (null이면 전체)
}

// 부스 카드 2열 (넓은 화면에서 2열, 카드 사이 24px)
function BoothGrid({ booths }: { booths: Booth[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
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

// 동백제 부스 목록 (제목 + 내용)
// 동백제 부스 목록. 선택한 학년은 주소와 결과 목록에 반영합니다.
function BoothSection({ grade }: BoothSectionProps) {
  const { state, retry } = useBooths('동백제', grade)

  return (
    <section id="booths" className="flex scroll-mt-20 flex-col gap-4">
      <h2 className="flex min-h-8 items-center gap-2 text-xl font-bold tracking-[-0.01em] text-wg-text">
        {grade ? `${grade}학년 부스` : '부스'}
        {state.status === 'success' && (
          <span className="text-base font-medium text-[#a8a29e]">{state.booths.length}</span>
        )}
      </h2>
      <BoothList grade={grade} state={state} onRetry={retry} />
    </section>
  )
}

type BoothListProps = {
  grade: Grade | null
  state: ReturnType<typeof useBooths>['state'] // useBooths가 돌려주는 상태 그대로
  onRetry: () => void
}

// 불러오는 중 / 에러 / 축제 없음 / 빈 목록 / 부스 목록 중 하나를 보여줌 (지금 순서 그대로)
function BoothList({ grade, state, onRetry }: BoothListProps) {
  // 1. 불러오는 중: 회색 카드 4개가 깜빡임 (animate-pulse)
  if (state.status === 'loading') {
    return (
      <div role="status" className="grid animate-pulse gap-4.75 md:grid-cols-2">
        <span className="sr-only">부스 정보를 불러오는 중이에요</span>
        {[1, 2, 3, 4].map((number) => (
          <div key={number} className="h-30 rounded-xl bg-wg-gray" />
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>부스 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 3. 동백제가 서버에 아직 없음
  if (state.status === 'noFestival') {
    return <p className="py-12 text-center text-wg-sub">부스 정보가 아직 없어요.</p>
  }

  // 4. 부스가 하나도 없음
  if (state.booths.length === 0) {
    return (
      <p className="py-12 text-center text-wg-sub">
        {grade ? `${grade}학년 부스가 아직 없어요.` : '아직 등록된 부스가 없어요.'}
      </p>
    )
  }

  // 5. 학년을 골랐으면 카드만 보여줌
  if (grade) return <BoothGrid booths={state.booths} />

  // 6. 전체 보기: 학년별로 작은 제목을 달아 묶음 (부스가 없는 학년은 건너뜀)
  return (
    <div className="flex flex-col gap-7">
      {GROUPS.map((group) => {
        const booths = state.booths.filter((booth) => booth.grade === group.grade)
        if (booths.length === 0) return null
        return (
          <div key={group.title} className="flex flex-col gap-3">
            <h3 className="text-[15px] font-bold">{group.title}</h3>
            <BoothGrid booths={booths} />
          </div>
        )
      })}
    </div>
  )
}

export default BoothSection

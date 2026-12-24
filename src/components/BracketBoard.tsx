import { useBrackets } from '../hooks/useBrackets'
import type { SportKey } from '../types/sports'
import { toSportLabel } from '../utils/sports'
import Bracket from './Bracket'

type BracketBoardProps = {
  sport: SportKey // 보여줄 종목
}

// 대진표 자리: 불러오는 중 / 에러 / 빈 화면 / 고른 종목의 대진표 중 하나를 보여줌
function BracketBoard({ sport }: BracketBoardProps) {
  const { state, retry } = useBrackets()
  const label = toSportLabel(sport) // 예: basketball → 농구

  // 1. 불러오는 중: 대진표 크기만 한 회색 상자가 깜빡임
  if (state.status === 'loading') {
    return (
      <div role="status" className="h-85 animate-pulse rounded-xl bg-wg-gray">
        <span className="sr-only">대진표를 불러오는 중이에요</span>
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>대진표를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 받아 온 대진표 중 고른 종목 하나만 찾기 (같은 종목이 여러 번 등록됐으면 가장 최근 것 = id가 큰 것)
  const bracket = state.brackets
    .filter((item) => item.sport === label)
    .sort((a, b) => b.id - a.id)[0]

  // 3. 이 종목의 대진표가 없음: 흰 상자 안에 갈색 제목 + 회색 설명 (공연 빈 화면과 같은 모양)
  if (!bracket) {
    return (
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-wg-border bg-white px-6 py-12 text-center">
        <p className="text-[15px] font-bold text-wg-primary">아직 등록된 대진표가 없어요</p>
        <p className="text-wg-sub">{label} 경기 일정이 정해지면 여기에서 보여 드릴게요.</p>
      </div>
    )
  }

  // 4. 종목 하나의 대진표 (좁은 화면 가로 밀기는 Bracket 안에서 처리)
  return <Bracket bracket={bracket} />
}

export default BracketBoard

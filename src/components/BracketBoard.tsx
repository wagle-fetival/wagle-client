import { useBrackets } from '../hooks/useBrackets'
import type { SportKey } from '../types/sports'
import { toSportLabel } from '../utils/sports'
import Bracket from './Bracket'

type BracketBoardProps = {
  sport: SportKey // 보여줄 종목
}

// 대진표 판: 불러오는 중 / 에러 / 빈 화면 / 고른 종목의 대진표 중 하나를 보여줌
function BracketBoard({ sport }: BracketBoardProps) {
  const { state, retry } = useBrackets()
  const label = toSportLabel(sport) // 예: basketball → 농구

  // 1. 불러오는 중: 판 모양 회색 상자가 깜빡임 (대진표 하나 높이에 맞춤)
  if (state.status === 'loading') {
    return (
      <div role="status" className="h-88 animate-pulse rounded-2xl bg-wagle-mist">
        <span className="sr-only">대진표를 불러오는 중이에요</span>
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="rounded-2xl bg-wagle-mist py-12 text-center text-wagle-muted">
        <p>대진표를 불러오지 못했어요.</p>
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

  // 받아 온 대진표 중 고른 종목 하나만 찾기
  const bracket = state.brackets.find((item) => item.sport === label)

  // 3. 이 종목의 대진표가 없음
  if (!bracket) {
    return (
      <p className="rounded-2xl bg-wagle-mist py-12 text-center text-wagle-muted">
        {label} 대진표가 아직 없어요.
      </p>
    )
  }

  // 4. 종목 하나의 대진표 (상자 안 스크롤 없음, 좁은 화면 가로 밀기는 Bracket 안에서 처리)
  return (
    <div className="rounded-2xl bg-wagle-mist p-4 md:p-6">
      <Bracket bracket={bracket} />
    </div>
  )
}

export default BracketBoard

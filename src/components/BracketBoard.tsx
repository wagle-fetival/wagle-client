import { useBrackets } from '../hooks/useBrackets'
import Bracket from './Bracket'

// 대진표 판: 불러오는 중 / 에러 / 빈 화면 / 종목별 대진표 중 하나를 보여줌
function BracketBoard() {
  const { state, retry } = useBrackets()

  // 1. 불러오는 중: 판 모양 회색 상자가 깜빡임
  if (state.status === 'loading') {
    return (
      <div role="status" className="h-[420px] animate-pulse rounded-2xl bg-wagle-mist">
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

  // 3. 종목이 하나도 없음
  if (state.brackets.length === 0) {
    return (
      <p className="rounded-2xl bg-wagle-mist py-12 text-center text-wagle-muted">
        대진표가 아직 없어요.
      </p>
    )
  }

  // 4. 종목별 대진표를 위아래로 쌓고, 판 안에서 스크롤
  // scrollbar-color: 스크롤 손잡이(진한 갈색)와 바탕(wheat) 색
  return (
    <div className="rounded-2xl bg-wagle-mist p-4 md:p-6">
      <div className="max-h-[420px] space-y-12 overflow-y-auto pr-2 [scrollbar-color:var(--color-wagle-brown-dark)_var(--color-wagle-wheat)]">
        {state.brackets.map((bracket) => (
          <Bracket key={bracket.id} bracket={bracket} />
        ))}
      </div>
    </div>
  )
}

export default BracketBoard

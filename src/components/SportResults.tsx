import { Link } from 'react-router-dom'

import { useBrackets } from '../hooks/useBrackets'
import type { SportBracket } from '../types/sports'
import { SPORTS } from '../utils/sports'

// 카드 한 줄에 여러 개: 255px보다 좁아지면 다음 줄로 (좁은 화면에서는 1칸)
const CARD_GRID = 'grid grid-cols-[repeat(auto-fit,minmax(min(255px,100%),1fr))] gap-4.75'

// 결승 두 팀 이름 (결승 칸이 없거나 아직 팀이 안 정해졌으면 "미정")
const getFinalists = (bracket: SportBracket) => {
  const [left, right] = bracket.root.children ?? []
  return [left?.team ?? '미정', right?.team ?? '미정']
}

// 축제 홈 "종목별 결과" (시안 SportHome.html): 종목마다 우승 팀 + 결승 두 팀
// 대진표 데이터에서 가져옴 (대진표 페이지와 같은 useBrackets)
function SportResults() {
  const { state, retry } = useBrackets()

  // 1. 불러오는 중: 회색 카드 3개가 깜빡임
  if (state.status === 'loading') {
    return (
      <div role="status" className={`${CARD_GRID} animate-pulse`}>
        <span className="sr-only">종목별 결과를 불러오는 중이에요</span>
        {[1, 2, 3].map((number) => (
          <div key={number} className="h-30 rounded-xl bg-wg-gray" />
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>종목별 결과를 불러오지 못했어요.</p>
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

  // 종목 순서(축구, 농구, 피구)대로, 종목마다 가장 최근 대진표 하나 (없는 종목은 뺌)
  const results = SPORTS.flatMap((sport) => {
    const bracket = state.brackets
      .filter((item) => item.sport === sport.label)
      .sort((a, b) => b.id - a.id)[0]
    return bracket ? [{ sport, bracket }] : []
  })

  // 3. 등록된 결과가 없음
  if (results.length === 0) {
    return (
      <p className="rounded-xl border border-wg-border bg-white px-6 py-12 text-center text-[15px] text-wg-sub">
        아직 등록된 결과가 없어요
      </p>
    )
  }

  // 4. 종목 카드: 누르면 그 종목의 대진표로
  return (
    <ul className={CARD_GRID}>
      {results.map(({ sport, bracket }) => {
        const [left, right] = getFinalists(bracket)
        const champion = bracket.root.team // 결승이 끝났으면 우승팀 이름

        return (
          <li key={sport.key}>
            <Link
              to={`/sports/bracket?sport=${sport.key}`}
              className="flex h-full flex-col items-start gap-3 rounded-xl border border-wg-border bg-white px-6 py-5.5 text-wg-text hover:border-wg-outline-active"
            >
              <span className="inline-flex h-5.75 max-w-full items-center truncate rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold text-wg-primary">
                {champion ? `${champion} 우승` : '우승 미정'}
              </span>
              <span className="flex flex-col gap-1.25">
                <strong className="text-[19px] font-bold tracking-[-0.01em] text-wg-primary">
                  {sport.label}
                </strong>
                <span className="text-wg-sub">
                  결승: {left} 대 {right}
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default SportResults

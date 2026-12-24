import { useSportsHallOfFame } from '../hooks/useSportsHallOfFame'
import type { FestivalTeam } from '../types/team'

// 흰 테두리 버튼 (다시 시도)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary'

// 카드 줄: 한 칸 최소 200px, 남는 자리는 비워 둠(auto-fill) → 카드가 적어도 너무 넓어지지 않음
const CARD_GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-5'

// 트로피 아이콘 (시안에 없어서 새로 그림): 컵 + 양쪽 손잡이 + 기둥 + 받침
function TrophyIcon() {
  return (
    <svg
      aria-hidden="true"
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3" />
      <path d="M17 6h3v1a3 3 0 0 1-3 3" />
      <path d="M12 14v4" />
      <path d="M8 20h8M9 20v-2h6v2" />
    </svg>
  )
}

// 체육대회 명예의 전당 본문: 종목별 1등 카드 + 참가 팀 칩
function SportsHallOfFame() {
  const { state, retry } = useSportsHallOfFame()

  // 1. 불러오는 중: 카드 크기만 한 회색 상자 3개가 깜빡임
  if (state.status === 'loading') {
    return (
      <div role="status" className={`${CARD_GRID} animate-pulse`}>
        <span className="sr-only">명예의 전당을 불러오는 중이에요</span>
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-48 rounded-xl bg-wg-gray" />
        ))}
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>명예의 전당을 불러오지 못했어요.</p>
        <button type="button" onClick={retry} className={OUTLINE_BUTTON}>
          다시 시도
        </button>
      </div>
    )
  }

  const { winners, teams } = state.data

  return (
    <>
      {/* 3. 1등 기록이 없으면 빈 화면 문구 (시안의 빈 화면 모양). 참가 팀은 아래에 그대로 보여줌 */}
      {winners.length === 0 ? (
        <p className="py-13.5 text-center text-[15px] text-wg-sub">아직 등록된 결과가 없어요</p>
      ) : (
        // 4. 종목별 1등 카드: 종목 이름 → 트로피 → 1등 → 팀 이름
        <ul className={CARD_GRID}>
          {winners.map((winner) => (
            <li
              key={winner.id}
              className="flex flex-col items-center gap-3 rounded-xl border border-wg-border bg-white p-6 text-center"
            >
              <h2 className="text-[22px] leading-[1.2] font-bold tracking-[-0.01em] text-wg-primary">
                {winner.awardName}
              </h2>
              <span className="text-wg-accent">
                <TrophyIcon />
              </span>
              <span className="text-[15px] font-bold text-wg-accent">1등</span>
              <p className="text-base font-bold">{winner.teamName}</p>
            </li>
          ))}
        </ul>
      )}

      {/* 참가 팀: 요청 실패(null)면 에러, 0개면 숨김 */}
      {teams === null ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-wg-sub">
          <p>참가 팀 목록을 불러오지 못했어요.</p>
          <button type="button" onClick={retry} className={OUTLINE_BUTTON}>
            다시 시도
          </button>
        </div>
      ) : (
        teams.length > 0 && <TeamChips teams={teams} />
      )}
    </>
  )
}

// "참가 팀 N" + 팀 이름 칩 목록
function TeamChips({ teams }: { teams: FestivalTeam[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[15px] font-bold tracking-[-0.025em]">
        참가 팀 <span className="text-wg-primary">{teams.length}</span>
      </h2>
      <ul className="flex flex-wrap gap-1.75">
        {teams.map((team) => (
          <li
            key={team.id}
            className="inline-flex min-h-8.5 items-center rounded-full border border-wg-outline-active bg-wg-tint px-3.5 text-[13px] font-semibold text-wg-primary"
          >
            {team.name}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SportsHallOfFame

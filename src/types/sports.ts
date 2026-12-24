// 대진표 타입: 지금은 관리자 대진표 등록(숨긴 탭, BracketRecordForm·apis/bracket.ts)에서만 씀

// 대진표의 칸 하나: 이 칸에 올라온 팀 + (있으면) 이 칸을 정한 아래 두 칸
export type BracketNode = {
  team: string | null // 팀 이름. 아직 경기 전이면 null → 화면에 "미정"
  children?: [BracketNode, BracketNode] // 맨 아래 팀 칸에는 없음
}

// 종목 하나의 대진표
export type SportBracket = {
  id: number
  sport: string // 종목 이름 (예: 축구)
  root: BracketNode // 맨 위 결승 칸 (team이 있으면 우승팀)
}

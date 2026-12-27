// 대진표의 칸 하나 (화면용): 이 칸에 올라온 팀 + (있으면) 이 칸을 정한 아래 두 칸
export type BracketNode = {
  team: string | null // 팀 이름. 아직 경기 전이면 null → 화면에 "미정"
  children?: [BracketNode, BracketNode] // 맨 아래 팀 칸에는 없음
}

// 종목 하나의 대진표 (화면용)
export type SportBracket = {
  id: number
  sport: string // 종목 이름 (예: 축구)
  root: BracketNode // 맨 위 결승 칸 (team이 있으면 우승팀)
}

// 서버가 보내주는 칸 (명세 BracketNode): children 개수가 정해져 있지 않고 비어 있을 수도 있음
// → apis/bracket.ts의 toBracketNode가 화면용 BracketNode로 바꿈
export type BracketNodeResponse = {
  team?: string | null
  children?: BracketNodeResponse[] | null
}

// 서버가 보내주는 종목 하나의 대진표 (명세 SportBracketResponse)
export type SportBracketResponse = {
  id: number
  sport: string
  root?: BracketNodeResponse | null
}

// 주소(?sport=)에 쓰는 종목 이름표
export type SportKey = 'soccer' | 'basketball' | 'dodgeball'

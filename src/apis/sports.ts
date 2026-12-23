import type { BracketNode, SportBracket } from '../types/sports'

// 맨 아래 팀 칸 만들기
const team = (name: string): BracketNode => ({ team: name })

// 경기 칸 만들기: winner는 이긴 팀 (아직 경기 전이면 null)
const match = (winner: string | null, left: BracketNode, right: BracketNode): BracketNode => ({
  team: winner,
  children: [left, right],
})

// 디자인과 같은 6팀 대진 (정윤서뚱땡이, 창.쫀.쿠는 부전승으로 바로 4강)
const designBracket = (champion: string | null) =>
  match(
    champion,
    match(
      '우승X=사살',
      match('우승X=사살', team('우승X=사살'), team('데이비드비컵')),
      team('정윤서뚱땡이'),
    ),
    match('창.쫀.쿠', match('광주굴비', team('광주굴비'), team('멋쟁이김준표')), team('창.쫀.쿠')),
  )

// 임시 데이터: 디자인 순서대로 축구, 농구, 피구
// 피구는 "결승 전" 화면을 확인하려고 우승팀을 비워 둠 (왕관이 숨겨지고 "미정"이 보임)
const MOCK_BRACKETS: SportBracket[] = [
  { id: 1, sport: '축구', root: designBracket('창.쫀.쿠') },
  { id: 2, sport: '농구', root: designBracket('창.쫀.쿠') },
  { id: 3, sport: '피구', root: designBracket(null) },
]

// 체육대회 종목별 대진표 가져오기
// TODO: 백엔드 API 나오면 findFestival('체육대회')로 축제 id를 찾고
//       GET /api/festival/{festivalId}/brackets (api.get)로 바꾸기
//       서버 응답의 칸 team도 팀 이름 글자라서 화면(Bracket.tsx)은 그대로 씀
export const getBrackets = () => Promise.resolve(MOCK_BRACKETS)

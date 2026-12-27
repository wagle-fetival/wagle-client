import type {
  BracketNode,
  BracketNodeResponse,
  SportBracket,
  SportBracketResponse,
} from '../types/sports'
import { checkArray } from '../utils/checkArray'
import { api } from './client'

// 서버 칸 → 화면 칸
// 아래 칸이 없거나 빈 배열이면 맨 아래 팀 칸, 정확히 2개면 경기 칸, 그 밖이면 그릴 수 없어서 에러
const toBracketNode = (node: BracketNodeResponse | null | undefined): BracketNode => {
  if (!node) throw new Error('대진표 칸이 비어 있어요')
  // 팀 이름이 없거나 빈 글자면 null → 화면에 "미정"
  const team = typeof node.team === 'string' && node.team.trim() ? node.team.trim() : null
  const children = node.children ?? []
  if (children.length === 0) return { team }
  if (children.length !== 2) {
    throw new Error(`대진표 칸의 아래 칸은 2개여야 해요 (지금 ${children.length}개)`)
  }
  return { team, children: [toBracketNode(children[0]), toBracketNode(children[1])] }
}

// 한 축제의 종목별 대진표 보기 (로그인 없이 가능)
// 모양이 이상한 대진표 하나 때문에 다른 종목까지 안 보이지 않게, 그 대진표만 빼고 개발자 도구에 남김
export const getBrackets = async (festivalId: number): Promise<SportBracket[]> => {
  const list = checkArray(
    await api.get<SportBracketResponse[]>(`/api/festival/${festivalId}/brackets`),
  )
  return list.flatMap((item) => {
    try {
      return [{ id: item.id, sport: item.sport, root: toBracketNode(item.root) }]
    } catch (error) {
      console.error('그릴 수 없는 대진표라서 뺐어요.', item, error)
      return []
    }
  })
}

// 한 축제에 종목 대진표 등록. body: { sport, root }
// root는 맨 위 결승 칸이고, children으로 아래 칸들이 이어지는 나무 모양 (types/sports.ts)
export const createBracket = (festivalId: number, sport: string, root: BracketNode) =>
  api.post<SportBracket>(`/api/festival/${festivalId}/brackets`, { sport, root })

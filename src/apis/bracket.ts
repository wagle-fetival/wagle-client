import type { BracketNode, SportBracket } from '../types/sports'
import { api } from './client'

// 한 축제에 종목 대진표 등록. body: { sport, root }
// root는 맨 위 결승 칸이고, children으로 아래 칸들이 이어지는 나무 모양 (types/sports.ts)
export const createBracket = (festivalId: number, sport: string, root: BracketNode) =>
  api.post<SportBracket>(`/api/festival/${festivalId}/brackets`, { sport, root })

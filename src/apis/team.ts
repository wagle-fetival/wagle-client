import type { FestivalTeam, FestivalTeamRequest } from '../types/team'
import { api } from './client'

// 한 축제의 참가 팀 목록 보기 (로그인 없이 가능)
// 명세에는 keyword(팀 이름 검색) 조건도 있지만 지금은 안 씀
export const getTeams = (festivalId: number) =>
  api.get<FestivalTeam[]>(`/api/festival/${festivalId}/teams`)

// 한 축제에 참가 팀 등록. body: { name, description, members, imageUrl }
export const createTeam = (festivalId: number, body: FestivalTeamRequest) =>
  api.post<FestivalTeam>(`/api/festival/${festivalId}/teams`, body)

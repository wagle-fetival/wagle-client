import type { FestivalTeam, FestivalTeamRequest } from '../types/team'
import { api } from './client'

// 한 축제에 참가 팀 등록. body: { name, description, members, imageUrl }
export const createTeam = (festivalId: number, body: FestivalTeamRequest) =>
  api.post<FestivalTeam>(`/api/festival/${festivalId}/teams`, body)

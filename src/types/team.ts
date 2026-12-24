// 참가 팀 등록 요청 (서버 FestivalTeamRequest)
export type FestivalTeamRequest = {
  name: string // 팀 이름
  description: string // 팀 소개
  members?: string // 팀원 이름 (쉼표로 나눈 글자 하나, 선택)
  imageUrl?: string // 이미지 주소 (선택)
}

// 서버가 돌려주는 참가 팀 (서버 FestivalTeamResponse, 화면에서 쓸 값만 적음)
export type FestivalTeam = {
  id: number
  festivalId: number
  name: string
  description: string
  members: string | null
  imageUrl: string | null
}

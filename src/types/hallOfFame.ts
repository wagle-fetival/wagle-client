// 명예의 전당 등록 요청 (서버 HallOfFameRequest)
export type HallOfFameRequest = {
  festivalId: number
  year: number // 연도 (예: 2026)
  rank: number // 순위 (예: 1)
  awardName: string // 수상명 (예: 대상)
  teamName: string
  title: string // 작품이나 경기 이름
  description: string
  imageUrl?: string // 이미지 주소 (선택)
}

// 서버가 돌려주는 명예의 전당 기록 (서버 HallOfFameResponse, 화면에서 쓸 값만 적음)
export type HallOfFame = {
  id: number
  festivalId: number
  festivalName: string
  year: number
  rank: number
  awardName: string
  teamName: string
  title: string
  description: string
  imageUrl: string | null
}

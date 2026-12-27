// 서버가 보내주는 축제 정보 (화면에서 쓸 값만 적음)
export type Festival = {
  id: number
  name: string // 축제 이름 (예: 동백제)
  year: number // 열리는 해 (예: 2026)
  startDate: string | null // 'YYYY-MM-DD', 날짜가 없으면 null
  endDate: string | null // 'YYYY-MM-DD', 날짜가 없으면 null
}

// 축제 등록 요청 (서버 FestivalCreateRequest)
export type FestivalCreateRequest = {
  name: string
  year: number
  startDate: string // 'YYYY-MM-DD'
  endDate: string // 'YYYY-MM-DD'
  description: string
  password: string // 나중에 축제를 수정·삭제할 때 필요
}

// 화면에 보여줄 축제 일정 (메인 "다가오는 축제" 카드, 동백제 축제 홈 위쪽)
// 서버 축제 응답에는 이동 주소·장소가 없어서 따로 둠 → utils/festivals.ts
export type UpcomingFestival = {
  name: string
  intro: string // 한 줄 소개
  href: string | null // 누르면 갈 페이지 (없으면 누르지 않음)
  startDate: string | null // 'YYYY-MM-DD', 일정이 없으면 null
  endDate?: string // 여러 날 열리면 마지막 날
  place: string | null // 장소, 없으면 null
}

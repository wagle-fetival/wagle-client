// 서버가 보내주는 공연 정보 (화면에서 쓸 값만 적음)
export type Performance = {
  id: number
  festivalId: number // 어느 축제의 공연인지 (번호)
  userId: number // 등록한 사람 번호 (내 정보 페이지에서 내 공연만 고를 때 씀)
  performer: string // 팀 이름 (예: 가영이와 아이들)
  startTime: string // 시작 시간 (날짜와 시간이 함께 들어 있는 글자)
  endTime: string // 끝나는 시간
  genre: string | null // 장르 (예: 밴드, 댄스). 없으면 null
  locationName: string | null // 공연 장소 이름 (예: 금봉관 강당). 없으면 null
}

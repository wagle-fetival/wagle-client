// 서버가 보내주는 공연 정보 (화면에서 쓸 값만 적음)
export type Performance = {
  id: number
  festivalId: number // 어느 축제의 공연인지 (번호)
  performer: string // 팀 이름 (예: 가영이와 아이들)
  startTime: string // 시작 시간 (날짜와 시간이 함께 들어 있는 글자)
  endTime: string // 끝나는 시간
  // TODO: 백엔드 API에 장르가 추가되면 필드 이름을 맞추고 ?를 지우기
  genre?: string // 장르 (예: 보컬, 댄스, 밴드). ?는 값이 없을 수도 있다는 뜻
}

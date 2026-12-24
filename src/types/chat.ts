// 서버가 보내주는 응원 톡 메시지 (서버 ChatMessageResponse, 화면에서 쓸 값만 적음)
// 팀 결정: 응원 톡은 익명 → 서버가 name(이름)을 보내도 타입에 넣지 않아서 화면에서 쓸 수 없게 함
export type ChatMessage = {
  messageId: number // 다음에 새 메시지만 받을 때 afterId로 씀
  festivalId: number
  userId: number // 내 메시지인지 구분할 때만 씀 ("나" / "익명")
  content: string
  createdAt: string // 보낸 시각 (날짜와 시간이 함께 들어 있는 글자)
}

// 응원 톡 보내기 요청 (서버 ChatMessageCreateRequest)
export type ChatMessageRequest = {
  content: string // 1~200자 (화면에서 막음)
}

// 서버가 보내주는 응원 톡 메시지 (서버 ChatMessageResponse, 화면에서 쓸 값만 적음)
export type ChatMessage = {
  messageId: number // 다음에 새 메시지만 받을 때 afterId로 씀
  festivalId: number
  userId: number // 내 메시지인지 구분할 때만 씀 ("나" / "익명")
  name?: string | null
  content: string
  createdAt: string // 보낸 시각 (날짜와 시간이 함께 들어 있는 글자)
}

// 응원 톡 보내기 요청 (서버 ChatMessageCreateRequest)
export type ChatMessageRequest = {
  content: string // 1~200자 (화면에서 막음)
}

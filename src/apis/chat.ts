import type { ChatMessage, ChatMessageRequest } from '../types/chat'
import { api } from './client'

// 응원 톡 받기 (로그인 없이 가능)
// afterId 없이 부르면 최신 50개가 오래된 순으로 옴
// afterId를 넣으면 그 메시지 뒤에 온 새 메시지만 옴 (없으면 [])
export const getChatMessages = (festivalId: number, afterId?: number) => {
  const query = afterId === undefined ? '' : `?${new URLSearchParams({ afterId: String(afterId) })}`
  return api.get<ChatMessage[]>(`/api/festival/${festivalId}/chat${query}`)
}

// 응원 톡 보내기 (로그인 필요). body: { content }
// 욕설이면 400 PROFANITY_DETECTED (백엔드 안내)
export const sendChatMessage = (festivalId: number, body: ChatMessageRequest) =>
  api.post<ChatMessage>(`/api/festival/${festivalId}/chat`, body)

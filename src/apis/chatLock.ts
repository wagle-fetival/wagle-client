import type { ChatLockRequest, ChatLockStatus } from '../types/chatLock'
import { api } from './client'

// 한 축제의 응원 톡 잠금 상태 보기
export const getChatLock = (festivalId: number) =>
  api.get<ChatLockStatus>(`/api/festival/${festivalId}/chat-lock`)

// 응원 톡 잠그기 (관리자). body: { minutes, reason }
export const lockChat = (festivalId: number, body: ChatLockRequest) =>
  api.put<ChatLockStatus>(`/api/admin/festival/${festivalId}/chat-lock`, body)

// 응원 톡 잠금 풀기 (관리자)
export const unlockChat = (festivalId: number) =>
  api.delete<ChatLockStatus>(`/api/admin/festival/${festivalId}/chat-lock`)

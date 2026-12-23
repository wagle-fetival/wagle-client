// 응원 톡 잠금 상태 (서버 ChatLockStatus)
export type ChatLockStatus = {
  locked: boolean // true면 지금 잠겨 있음
  lockedUntil: string | null // 잠금이 풀리는 시각. 명세에 null 여부가 없어서 null도 받음
  reason: string | null // 잠금 사유. 명세에 null 여부가 없어서 null도 받음
}

// 응원 톡 잠그기 요청 (서버 ChatLockRequest)
export type ChatLockRequest = {
  minutes: number // 몇 분 동안 잠글지
  reason?: string // 잠금 사유 (선택)
}

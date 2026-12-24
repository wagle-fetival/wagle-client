// 응원 톡 잠금 상태 (서버 ChatLockStatus)
export type ChatLockStatus = {
  locked: boolean // true면 지금 잠겨 있음
  lockedUntil: string | null // 잠금이 풀리는 시각. 직접 풀 때까지 잠그면 없음(null)
  reason: string | null // 잠금 사유. 명세에 null 여부가 없어서 null도 받음
}

// 응원 톡 잠그기 요청 (서버 ChatLockRequest)
// 백엔드 안내: minutes는 1~10080분(7일)까지. 빼고 보내면 직접 풀 때까지 잠김. 0을 보내면 에러
export type ChatLockRequest = {
  minutes?: number // 몇 분 동안 잠글지 (직접 풀 때까지면 빼고 보냄)
  reason?: string // 잠금 사유 (선택)
}

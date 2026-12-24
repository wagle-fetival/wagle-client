import { useEffect, useState } from 'react'

import { getChatLock, lockChat, unlockChat } from '../apis/chatLock'
import { useFestivals } from '../hooks/useFestivals'
import type { ChatLockStatus } from '../types/chatLock'
import { toAdminErrorMessage } from '../utils/adminError'
import FestivalSelect from './FestivalSelect'
import Input from './Input'
import PillButton from './PillButton'

// 고를 수 있는 잠금 시간 (분). null은 "직접 풀 때까지" (서버에 minutes를 빼고 보냄)
const LOCK_MINUTES: { minutes: number | null; label: string }[] = [
  { minutes: 10, label: '10분' },
  { minutes: 30, label: '30분' },
  { minutes: 60, label: '1시간' },
  { minutes: null, label: '직접 풀 때까지' },
]

// 흰 테두리 버튼 (다시 시도)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary'

// 잠금 상태 문구
// 잠김 + lockedUntil 있음 → '오후 9:30까지 잠겨 있어요' / 없음 → '직접 풀 때까지 잠겨 있어요'
const getLockText = (lock: ChatLockStatus) => {
  if (!lock.locked) return '지금 열려 있어요'
  if (!lock.lockedUntil) return '직접 풀 때까지 잠겨 있어요'

  const until = new Date(lock.lockedUntil)
  // 서버 시각 글자가 이상하면 시각 없이 보여줌
  if (Number.isNaN(until.getTime())) return '지금 잠겨 있어요'
  // ko-KR + hour: 'numeric' → '오후 9:30' 모양
  const time = until.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
  return `${time}까지 잠겨 있어요`
}

// 응원 톡 잠금 (시안 Admin.html 위쪽 흰 상자)
function ChatLockSection() {
  const { state, retry } = useFestivals()
  const [selectedId, setSelectedId] = useState<number | null>(null) // 직접 고른 축제
  const [lock, setLock] = useState<ChatLockStatus | null>(null) // null: 아직 모름
  const [lockFailed, setLockFailed] = useState(false) // 잠금 상태 불러오기 실패
  const [lockTry, setLockTry] = useState(0) // 숫자가 바뀌면 잠금 상태를 다시 불러옴
  const [minutes, setMinutes] = useState<number | null>(30) // 시안 기본값 30분, null은 직접 풀 때까지
  const [reason, setReason] = useState('')
  const [isBusy, setIsBusy] = useState(false) // 잠그기·풀기 요청 중
  const [actionError, setActionError] = useState<string | null>(null)

  // 아직 고르지 않았으면 목록의 첫 축제를 씀
  const festivalId =
    selectedId ?? (state.status === 'success' ? (state.festivals[0]?.id ?? null) : null)

  // 축제가 정해지거나 바뀌면 그 축제의 잠금 상태를 불러옴
  useEffect(() => {
    if (festivalId === null) return
    let ignore = false // 축제를 또 바꾼 뒤에 온 예전 응답은 무시

    getChatLock(festivalId)
      .then((status) => {
        if (!ignore) setLock(status)
      })
      .catch((error: unknown) => {
        if (ignore) return
        console.error(error)
        setLockFailed(true)
      })

    return () => {
      ignore = true
    }
  }, [festivalId, lockTry])

  // 축제를 바꾸면 이전 축제의 상태·에러를 지움
  const handleFestivalChange = (id: number) => {
    setSelectedId(id)
    setLock(null)
    setLockFailed(false)
    setActionError(null)
  }

  const retryLock = () => {
    setLock(null)
    setLockFailed(false)
    setLockTry((count) => count + 1)
  }

  // 잠겨 있으면 풀고, 열려 있으면 잠금
  const handleToggle = async () => {
    if (festivalId === null || lock === null) return
    setIsBusy(true)
    setActionError(null)
    try {
      const next = lock.locked
        ? await unlockChat(festivalId)
        : // 직접 풀 때까지(null)면 minutes를 빼고 보냄 (0을 보내면 에러), 사유는 적었을 때만
          await lockChat(festivalId, {
            minutes: minutes ?? undefined,
            reason: reason.trim() || undefined,
          })
      setLock(next) // 서버가 돌려준 새 잠금 상태로 화면 바꿈
    } catch (error) {
      console.error(error)
      setActionError(toAdminErrorMessage(error)) // 403 ADMIN_ONLY면 "관리자만 할 수 있어요."
    } finally {
      setIsBusy(false)
    }
  }

  const isLocked = lock?.locked ?? false

  return (
    // 시안: 테두리 + 모서리 12px + 안쪽 여백 24px, 줄 사이 19px
    <section className="flex flex-col gap-4.75 rounded-xl border border-wg-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[15px] font-bold tracking-[-0.025em]">응원 톡 잠금</h2>
        {/* 지금 상태: 잠겨 있으면 빨간 글자 */}
        {festivalId !== null && !lockFailed && (
          <span
            role="status"
            className={`inline-flex items-center gap-1.75 font-bold ${lock === null ? 'text-wg-sub' : isLocked ? 'text-wg-danger' : 'text-wg-text'}`}
          >
            {/* 말풍선 아이콘 (시안 Admin.html) */}
            <svg
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M4 5h16v11H11l-5 4v-4H4V5z" />
            </svg>
            {lock === null ? '상태를 확인하고 있어요...' : getLockText(lock)}
          </span>
        )}
      </div>

      {/* 축제 목록 상태 */}
      {state.status === 'loading' && <p className="text-wg-sub">축제 목록을 불러오고 있어요...</p>}
      {state.status === 'error' && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-wg-danger">
            축제 목록을 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={OUTLINE_BUTTON}>
            다시 시도
          </button>
        </div>
      )}
      {state.status === 'success' && state.festivals.length === 0 && (
        <p className="text-wg-sub">등록된 축제가 없어요.</p>
      )}

      {state.status === 'success' && festivalId !== null && (
        <>
          {/* 축제 + 잠금 사유 (넓으면 한 줄, 좁으면 두 줄) */}
          <div className="flex flex-wrap items-end gap-4.25">
            <div className="flex-[1_1_170px]">
              <FestivalSelect
                id="chat-lock-festival"
                festivals={state.festivals}
                value={festivalId}
                onChange={handleFestivalChange}
                disabled={isBusy}
              />
            </div>
            <div className="flex-[2_1_238px]">
              {/* 이미 잠겨 있으면 사유를 바꿀 수 없음 (잠금 풀기만 가능) */}
              <Input
                id="chat-lock-reason"
                label="잠금 사유 (선택)"
                placeholder="예: 폐회식 진행 중"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                disabled={isBusy || isLocked}
              />
            </div>
          </div>

          {/* fieldset + legend: 버튼 묶음에 "잠금 시간"이라는 이름을 붙여 줌 */}
          <fieldset className="m-0 border-0 p-0">
            <legend className="pb-1.75 text-[13px] font-bold">잠금 시간</legend>
            <div className="flex flex-wrap gap-1.75">
              {/* 이미 잠겨 있으면 잠금 시간을 고를 수 없음 */}
              {LOCK_MINUTES.map((option) => (
                <PillButton
                  key={option.label}
                  isSelected={minutes === option.minutes}
                  onClick={() => setMinutes(option.minutes)}
                  disabled={isBusy || isLocked}
                >
                  {option.label}
                </PillButton>
              ))}
            </div>
          </fieldset>

          {lockFailed && (
            <div className="flex flex-wrap items-center gap-3">
              <p role="alert" className="text-wg-danger">
                잠금 상태를 불러오지 못했어요.
              </p>
              <button type="button" onClick={retryLock} className={OUTLINE_BUTTON}>
                다시 시도
              </button>
            </div>
          )}
          {actionError && (
            <p role="alert" className="text-[13px] text-wg-danger">
              {actionError}
            </p>
          )}

          <div>
            {/* 잠겨 있으면 "잠금 풀기", 열려 있으면 "채팅 잠그기" 하나만 보여줌
                상태를 모르면 잠글지 풀지 정할 수 없어서 막음 */}
            <button
              type="button"
              onClick={handleToggle}
              disabled={isBusy || lock === null}
              className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white disabled:opacity-50"
            >
              {isLocked ? '잠금 풀기' : '채팅 잠그기'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default ChatLockSection

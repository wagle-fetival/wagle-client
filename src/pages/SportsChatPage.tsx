import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { ApiError } from '../apis/client'
import FestivalLayout from '../components/FestivalLayout'
import SportsSidebar from '../components/SportsSidebar'
import { useChat } from '../hooks/useChat'
import type { ChatLockStatus } from '../types/chatLock'
import { isLoggedIn } from '../utils/auth'

const MAX_LENGTH = 200 // 응원 톡 글자 수 제한

// 날짜·시간 글자 → "오후 3:30" (잘못된 값이면 빈 글자)
const toClock = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
}

// 잠금 안내 둘째 줄: "오후 3:30에 다시 열려요 · 폐회식 진행 중"
const toLockDetail = (lock: ChatLockStatus) => {
  const until = lock.lockedUntil ? toClock(lock.lockedUntil) : ''
  const when = until ? `${until}에 다시 열려요` : '관리자가 열 때까지 기다려주세요'
  const reason = lock.reason?.trim()
  return reason ? `${when} · ${reason}` : when
}

// 보내기 에러 → 화면 문구
const toSendError = (error: unknown) => {
  if (error instanceof ApiError && error.code === 'PROFANITY_DETECTED') {
    return '부적절한 표현이 있어요'
  }
  return '잠시 후 다시 시도해주세요.'
}

// 체육대회 응원 톡 (시안 SportChat.html): /sports/chat
// 팀 결정: 익명 채팅 (내 메시지는 "나", 다른 사람은 "익명"), 오른쪽 무대 패널은 뺌
function SportsChatPage() {
  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="chat" />}>
      <div className="flex flex-col gap-8 pt-8 text-sm break-keep text-wg-text lg:pt-10">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="text-sm font-bold text-wg-accent">체육대회 · 응원 톡</span>
          <h1 className="font-wg-display text-3xl leading-[1.3] font-bold text-wg-primary md:text-4xl">
            응원 톡
          </h1>
          <p className="text-base leading-7 text-wg-sub">
            축제에 온 모두가 함께 보는 응원 톡이에요.
          </p>
        </div>

        <ChatRoom festivalName="체육대회" />
      </div>
    </FestivalLayout>
  )
}

// 채팅 상자: 메시지 목록 + 아래 입력칸
export function ChatRoom({ festivalName }: { festivalName: string }) {
  const { state, messages, lock, myUserId, myUserName, retry, send } = useChat(festivalName)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const stickToBottomRef = useRef(true) // 맨 아래를 보고 있는지 (처음에는 맨 아래로)

  // 새 메시지가 오면, 맨 아래를 보고 있을 때만 아래로 내림 (위로 올려 읽는 중이면 그대로)
  useEffect(() => {
    const list = listRef.current
    if (list && stickToBottomRef.current) list.scrollTop = list.scrollHeight
  }, [messages])

  // 스크롤할 때마다 맨 아래 근처(40px 안)인지 기억
  const handleScroll = () => {
    const list = listRef.current
    if (!list) return
    stickToBottomRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40
  }

  // 1. 불러오는 중
  if (state.status === 'loading') {
    return (
      <div role="status" className="h-110.5 animate-pulse rounded-xl bg-wg-gray">
        <span className="sr-only">응원 톡을 불러오는 중이에요</span>
      </div>
    )
  }

  // 2. 에러: 안내 문구 + 다시 시도 버튼
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>응원 톡을 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 3. 체육대회가 서버에 아직 없음
  if (state.status === 'noFestival') {
    return (
      <p className="rounded-xl border border-wg-border bg-white px-6 py-12 text-center text-[15px] text-wg-sub">
        응원 톡이 아직 열리지 않았어요
      </p>
    )
  }

  const loggedIn = isLoggedIn()
  const isBlocked = lock.locked || isSending // 잠겼거나 보내는 중이면 입력을 막음

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // 새로고침 막기
    const content = text.trim()
    if (isBlocked || !content) return

    setIsSending(true)
    setError('')
    try {
      await send(content)
      setText('')
      stickToBottomRef.current = true // 내가 보낸 메시지는 바로 보이게 맨 아래로
    } catch (caught) {
      console.error(caught)
      // 401이면 client.ts가 로그인 기록을 지워서 입력칸 대신 로그인 안내가 보임
      if (!(caught instanceof ApiError && caught.status === 401)) setError(toSendError(caught))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-wg-border bg-white">
      {/* 메시지 목록: 높이 442px, 넘치면 안에서 스크롤 */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex h-110.5 flex-col gap-3.5 overflow-y-auto p-5.5"
      >
        {messages.length === 0 && (
          <p className="m-auto text-center text-wg-sub">
            아직 응원 메시지가 없어요. 첫 응원을 보내보세요!
          </p>
        )}
        {messages.map((message) => {
          const isMine = myUserId !== null && message.userId === myUserId
          return (
            <div
              key={message.messageId}
              className={`flex flex-col gap-1.25 ${isMine ? 'items-end' : 'items-start'}`}
            >
              {/* 팀 결정: 이름 대신 "나" / "익명" */}
              <span className="text-[13px] font-semibold text-wg-sub">
                {message.name || (isMine ? myUserName || '나' : '이름 없음')}
              </span>
              <div
                className={`flex max-w-[82%] items-end gap-1.75 ${isMine ? 'flex-row-reverse' : ''}`}
              >
                <p
                  className={`min-w-0 rounded-lg px-3.5 py-2.25 leading-[1.55] wrap-anywhere whitespace-pre-line text-wg-text ${isMine ? 'bg-wg-tint' : 'bg-wg-gray'}`}
                >
                  {message.content}
                </p>
                <time dateTime={message.createdAt} className="shrink-0 text-[13px] text-wg-sub">
                  {toClock(message.createdAt)}
                </time>
              </div>
            </div>
          )
        })}
      </div>

      {/* 아래 입력 영역 */}
      <div className="flex flex-col gap-2 border-t border-wg-line px-5.5 pt-4.25 pb-5">
        {/* 잠겨 있으면: 자물쇠 + 안내 (입력칸은 아래에서 막힘) */}
        {lock.locked && (
          <div role="status" className="flex items-center gap-3">
            <div className="flex size-10.25 shrink-0 items-center justify-center rounded-wg-btn border border-wg-border text-wg-primary">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="5" y="11" width="14" height="9" rx="2.5" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </div>
            <div className="flex flex-col gap-0.5">
              <strong>지금은 응원 톡이 잠겨 있어요</strong>
              <span className="text-[13px] text-wg-sub">{toLockDetail(lock)}</span>
            </div>
          </div>
        )}

        {loggedIn ? (
          <>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor="chat-message" className="sr-only">
                  응원 메시지
                </label>
                <input
                  id="chat-message"
                  maxLength={MAX_LENGTH}
                  autoComplete="off"
                  placeholder="무대 위 친구들에게 응원을 보내주세요"
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value)
                    setError('') // 다시 쓰기 시작하면 에러를 지움
                  }}
                  disabled={isBlocked}
                  className="min-h-10.5 w-full rounded-wg-btn border border-wg-border bg-white px-3.5 py-2.5 text-sm text-wg-text outline-none placeholder:text-wg-sub focus:border-wg-primary disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                aria-label="보내기"
                disabled={isBlocked || !text.trim()}
                className="inline-flex size-10.5 shrink-0 items-center justify-center rounded-wg-btn bg-wg-primary text-white disabled:opacity-50"
              >
                {/* 종이비행기 아이콘 */}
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
                >
                  <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </form>
            <div className="flex justify-between gap-3.5 text-[13px] text-wg-sub">
              <span role="alert" className="font-bold text-wg-danger">
                {error}
              </span>
              <span>
                {text.length} / {MAX_LENGTH}
              </span>
            </div>
          </>
        ) : (
          // 로그인 안 했으면: 읽기만 가능 + 로그인 안내
          <p className="flex flex-wrap items-center justify-between gap-2 text-wg-sub">
            응원 톡을 보내려면 로그인해주세요.
            <Link
              to="/login"
              className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white"
            >
              로그인
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

export default SportsChatPage

import { useCallback, useEffect, useRef, useState } from 'react'

import { getChatMessages, sendChatMessage } from '../apis/chat'
import { getChatLock } from '../apis/chatLock'
import { findFestival } from '../apis/festival'
import { getMe } from '../apis/user'
import type { ChatMessage } from '../types/chat'
import type { ChatLockStatus } from '../types/chatLock'
import { isLoggedIn } from '../utils/auth'
import { checkArray } from '../utils/checkArray'

const POLL_MS = 4000 // 새 메시지·잠금 상태를 다시 받는 간격 (팀 결정: 4초)

// 잠금 상태를 모를 때 (요청 실패): 열려 있다고 보고, 막혀 있으면 보낼 때 서버가 거절함
const UNKNOWN_LOCK: ChatLockStatus = { locked: false, lockedUntil: null, reason: null }

// 화면이 가질 수 있는 상태
type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'noFestival' } // 이름이 맞는 축제가 서버에 없음
  | { status: 'ready'; festivalId: number }

// 원래 목록 + 새 메시지 합치기: 같은 messageId는 하나만, 오래된 순서로
const mergeMessages = (current: ChatMessage[], incoming: ChatMessage[]) => {
  if (incoming.length === 0) return current
  const byId = new Map(current.map((message) => [message.messageId, message]))
  for (const message of incoming) byId.set(message.messageId, message)
  return [...byId.values()].sort((a, b) => a.messageId - b.messageId)
}

// 브라우저 탭이 숨겨져 있는지 (다른 탭을 보거나 창을 내렸을 때)
const isHidden = () => document.visibilityState === 'hidden'

// 축제 이름으로 응원 톡을 불러오고, 4초마다 새 메시지와 잠금 상태를 다시 받는 훅
// 탭이 숨겨지면 멈추고, 다시 보이면 바로 한 번 받은 뒤 다시 4초마다 받음
export function useChat(festivalName: string) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [lock, setLock] = useState<ChatLockStatus>(UNKNOWN_LOCK)
  const [myUserId, setMyUserId] = useState<number | null>(null) // 로그인 안 했으면 null
  const [myUserName, setMyUserName] = useState('')
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨
  const lastIdRef = useRef<number | undefined>(undefined) // 받은 메시지 중 마지막 messageId

  // 새 메시지를 목록에 넣고 마지막 messageId를 기억 (다음 요청의 afterId)
  const addMessages = useCallback((incoming: ChatMessage[]) => {
    for (const message of incoming) {
      lastIdRef.current = Math.max(lastIdRef.current ?? 0, message.messageId)
    }
    setMessages((current) => mergeMessages(current, incoming))
  }, [])

  // 내 회원 번호 ("나" / "익명" 구분용). 로그인 안 했거나 실패하면 모두 "익명"
  useEffect(() => {
    if (!isLoggedIn()) return
    let ignore = false
    getMe()
      .then((user) => {
        if (!ignore) {
          setMyUserId(user.userId)
          setMyUserName(user.name)
        }
      })
      .catch((error: unknown) => console.error(error))
    return () => {
      ignore = true
    }
  }, [])

  // 처음 불러오기 → 그다음부터 4초마다 새 메시지·잠금 상태
  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시
    let timer: number | undefined
    let festivalId: number | null = null // 처음 불러오기가 끝나야 정해짐
    let isRefreshing = false // 요청이 겹쳐서 두 번 가지 않게

    // 새 메시지와 잠금 상태를 같이 받기 (하나가 실패해도 나머지는 반영)
    const refresh = async (id: number) => {
      const [newMessages, newLock] = await Promise.allSettled([
        getChatMessages(id, lastIdRef.current).then((list) => checkArray(list)),
        getChatLock(id),
      ])
      if (ignore) return
      if (newMessages.status === 'fulfilled') addMessages(newMessages.value)
      else console.error(newMessages.reason)
      if (newLock.status === 'fulfilled') setLock(newLock.value)
      else console.error(newLock.reason)
    }

    // 4초 뒤 다시 받기 예약 (탭이 숨겨져 있으면 예약하지 않음)
    const scheduleNext = () => {
      window.clearTimeout(timer)
      if (ignore || isHidden()) return
      timer = window.setTimeout(() => void tick(), POLL_MS)
    }

    // 한 번 받고 다음 예약 (setTimeout 줄줄이: 요청이 늦어져도 겹쳐서 보내지 않음)
    const tick = async () => {
      if (ignore || festivalId === null || isRefreshing) return
      isRefreshing = true
      try {
        await refresh(festivalId)
      } finally {
        isRefreshing = false
      }
      scheduleNext()
    }

    // 탭이 숨겨지면 멈춤 / 다시 보이면 바로 한 번 받고 다시 4초마다
    const handleVisibilityChange = () => {
      window.clearTimeout(timer)
      if (!isHidden()) void tick()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const start = async () => {
      const festival = await findFestival(festivalName)
      if (ignore) return
      if (!festival) {
        setState({ status: 'noFestival' })
        return
      }

      // 처음에는 afterId 없이 → 최신 50개 (오래된 순)
      lastIdRef.current = undefined
      setMessages([])
      const first = checkArray(await getChatMessages(festival.id))
      if (ignore) return
      addMessages(first)

      // 잠금 상태는 실패해도 화면은 보여줌 (열려 있다고 보고, 4초 뒤 다시 확인)
      try {
        const firstLock = await getChatLock(festival.id)
        if (!ignore) setLock(firstLock)
      } catch (error) {
        console.error(error)
      }
      if (ignore) return

      festivalId = festival.id
      setState({ status: 'ready', festivalId: festival.id })
      scheduleNext()
    }

    start().catch((error: unknown) => {
      if (ignore) return
      console.error(error) // 자세한 원인은 개발자 도구에서만 확인
      setState({ status: 'error' })
    })

    return () => {
      ignore = true
      window.clearTimeout(timer) // 화면을 떠나면 새로고침을 멈춤
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [festivalName, tryCount, addMessages])

  const retry = () => {
    setState({ status: 'loading' })
    setTryCount((count) => count + 1)
  }

  // 응원 톡 보내기: 성공하면 바로 목록에 넣음 (에러는 화면에서 문구로 바꿈)
  const send = async (content: string) => {
    if (state.status !== 'ready') return
    const message = await sendChatMessage(state.festivalId, { content })
    addMessages([message])
  }

  return { state, messages, lock, myUserId, myUserName, retry, send }
}

import { useEffect, useSyncExternalStore } from 'react'

import { ApiError } from '../apis/client'
import { getMe } from '../apis/user'
import { isLoggedIn, isLoginVerified, markLoggedIn, subscribeAuth } from '../utils/auth'

type LoginState = 'checking' | 'loggedIn' | 'loggedOut'

// 지금 로그인 상태 계산: 기록이 있어도 서버 확인 전이면 'checking'
const getLoginState = (): LoginState => {
  if (!isLoggedIn()) return 'loggedOut'
  return isLoginVerified() ? 'loggedIn' : 'checking'
}

// 확인하는 사이에 로그아웃했으면 다시 로그인으로 바꾸지 않음
const confirmLogin = () => {
  if (isLoggedIn()) markLoggedIn()
}

// 실제 로그인 상태를 알려주는 훅 (헤더에서 씀)
// useSyncExternalStore: React 밖의 값(localStorage)이 바뀌면 화면을 다시 그려 주는 React 훅
export function useLoginState() {
  const state = useSyncExternalStore(subscribeAuth, getLoginState)

  useEffect(() => {
    if (state !== 'checking') return

    getMe()
      .then(confirmLogin)
      .catch((error: unknown) => {
        // 401이면 client.ts가 이미 기록을 지우고 이벤트를 보내서 'loggedOut'이 됨
        if (error instanceof ApiError && error.status === 401) return
        // 서버·인터넷 오류는 로그아웃이 아니므로 저장된 기록을 그대로 믿음
        console.error(error)
        confirmLogin()
      })
  }, [state])

  return state
}

import { useEffect, useState } from 'react'

import { ApiError } from '../apis/client'
import { getMe } from '../apis/user'
import type { User } from '../types/user'

// 화면이 가질 수 있는 상태 (회원 정보는 성공했을 때만 있음)
type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'unauthorized' } // 로그인이 만료됨 (401)
  | { status: 'success'; user: User }

// 내 정보를 불러오는 훅 (내 정보 페이지에서 씀)
export function useMe() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    getMe()
      .then((user) => {
        if (!ignore) setState({ status: 'success', user })
      })
      .catch((error: unknown) => {
        if (ignore) return
        // 401이면 로그인이 만료된 것 (client.ts가 로그인 기록도 지워 줌)
        if (error instanceof ApiError && error.status === 401) {
          setState({ status: 'unauthorized' })
          return
        }
        console.error(error) // 자세한 원인은 개발자 도구에서만 확인
        setState({ status: 'error' })
      })

    return () => {
      ignore = true
    }
  }, [tryCount])

  const retry = () => {
    setState({ status: 'loading' })
    setTryCount((count) => count + 1)
  }

  // 이름·사진을 바꾸면 서버가 돌려준 새 회원 정보로 화면을 바꿈
  const setUser = (user: User) => setState({ status: 'success', user })

  return { state, retry, setUser }
}

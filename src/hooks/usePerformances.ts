import { useEffect, useState } from 'react'

import { getPerformances } from '../apis/performance'
import type { Performance } from '../types/performance'

// 화면이 가질 수 있는 세 가지 상태 (공연 목록은 성공했을 때만 있음)
type State =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; performances: Performance[] }

// 공연 목록을 불러오고, 지금 상태와 다시 시도 함수를 알려주는 훅
export function usePerformances() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    getPerformances()
      .then((performances) => {
        // 서버 주소가 잘못되면 목록 대신 다른 내용이 올 수 있어서 확인
        if (!Array.isArray(performances)) throw new Error('공연 목록이 배열이 아니에요')
        if (!ignore) setState({ status: 'success', performances })
      })
      .catch((error: unknown) => {
        if (ignore) return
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

  return { state, retry }
}

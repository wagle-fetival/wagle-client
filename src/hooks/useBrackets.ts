import { useEffect, useState } from 'react'

import { getBrackets } from '../apis/sports'
import type { SportBracket } from '../types/sports'
import { checkArray } from '../utils/checkArray'

// 화면이 가질 수 있는 상태 (대진표는 성공했을 때만 있음)
// TODO: 백엔드 API 나오면 체육대회를 못 찾았을 때의 { status: 'noFestival' } 추가
type State =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; brackets: SportBracket[] }

// 체육대회 종목별 대진표를 불러오는 훅
export function useBrackets() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    getBrackets()
      .then((brackets) => {
        if (!ignore) setState({ status: 'success', brackets: checkArray(brackets) })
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

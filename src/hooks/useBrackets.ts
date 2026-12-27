import { useEffect, useState } from 'react'

import { getBrackets } from '../apis/bracket'
import { findFestival } from '../apis/festival'
import type { SportBracket } from '../types/sports'

// 화면이 가질 수 있는 상태 (대진표는 성공했을 때만 있음)
type State =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; brackets: SportBracket[] }

// 체육대회 종목별 대진표를 불러오는 훅
export function useBrackets() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async () => {
      // 축제 id는 코드에 쓰지 않고 이름으로 찾음 (같은 이름이 여러 해면 가장 최근 해)
      const festival = await findFestival('체육대회')
      // 체육대회 축제가 없으면 빈 목록 → 모든 종목에 "아직 등록된 대진표가 없어요"
      if (!festival) return []
      return getBrackets(festival.id)
    }

    load()
      .then((brackets) => {
        if (!ignore) setState({ status: 'success', brackets })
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

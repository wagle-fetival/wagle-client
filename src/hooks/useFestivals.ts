import { useEffect, useState } from 'react'

import { getFestivals } from '../apis/festival'
import type { Festival } from '../types/festival'
import { checkArray } from '../utils/checkArray'

// 화면이 가질 수 있는 상태 (목록은 성공했을 때만 있음)
type State =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; festivals: Festival[] }

// 축제 목록을 불러오는 훅 (관리자 화면에서 축제를 고를 때 씀)
export function useFestivals() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    getFestivals()
      .then((festivals) => {
        // checkArray가 에러를 던지면 아래 catch로 감
        if (!ignore) setState({ status: 'success', festivals: checkArray(festivals) })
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

  // 새로 등록한 축제를 목록 끝에 바로 넣음 (목록을 다시 불러오지 않아도 다른 탭에서 고를 수 있게)
  const addFestival = (festival: Festival) => {
    setState((prev) =>
      prev.status === 'success'
        ? { status: 'success', festivals: [...prev.festivals, festival] }
        : prev,
    )
  }

  return { state, retry, addFestival }
}

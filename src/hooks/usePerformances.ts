import { useEffect, useState } from 'react'

import { getFestivals } from '../apis/festival'
import { getPerformances } from '../apis/performance'
import type { Performance } from '../types/performance'

// 화면이 가질 수 있는 상태 (공연 목록은 성공했을 때만 있음)
type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'noFestival' } // 이름이 맞는 축제가 서버에 없음
  | { status: 'success'; performances: Performance[] }

// 서버 주소가 잘못되면 목록 대신 다른 내용이 올 수 있어서 배열인지 확인
function checkArray<T>(value: T[]) {
  if (!Array.isArray(value)) throw new Error('목록이 배열이 아니에요')
  return value
}

// 축제 이름으로 축제를 찾고, 그 축제의 공연 목록을 불러오는 훅
export function usePerformances(festivalName: string) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async () => {
      // 1. 축제 목록에서 이름이 같은 축제 찾기 (같은 이름이 여러 해 있으면 가장 최근 해)
      const festivals = checkArray(await getFestivals())
      const festival = festivals
        .filter((item) => item.name === festivalName)
        .sort((a, b) => b.year - a.year)[0]
      if (!festival) return { status: 'noFestival' } as const

      // 2. 찾은 축제 번호로 공연 목록 가져오기
      const performances = checkArray(await getPerformances(festival.id))
      return { status: 'success', performances } as const
    }

    load()
      .then((result) => {
        if (!ignore) setState(result)
      })
      .catch((error: unknown) => {
        if (ignore) return
        console.error(error) // 자세한 원인은 개발자 도구에서만 확인
        setState({ status: 'error' })
      })

    return () => {
      ignore = true
    }
  }, [festivalName, tryCount])

  const retry = () => {
    setState({ status: 'loading' })
    setTryCount((count) => count + 1)
  }

  return { state, retry }
}

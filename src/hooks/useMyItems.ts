import { useEffect, useState } from 'react'

import { getBooths } from '../apis/booth'
import { getFestivals } from '../apis/festival'
import { getPerformances } from '../apis/performance'
import { checkArray } from '../utils/checkArray'
import { formatTime } from '../utils/date'
import { getLocation } from '../utils/stage'

// 내 정보 페이지 목록의 한 줄
export type MyItem = {
  key: string // 부스와 공연 번호가 겹칠 수 있어서 'booth-1', 'performance-1'처럼 만듦
  kind: 'booth' | 'performance'
  lead: string // 왼쪽 큰 글자: 부스는 위치(1-1), 공연은 시작 시간(15:30)
  title: string // 부스 이름 / 공연 팀 이름
  detail: string // '부스 · 동백제 · 음식' (없는 값은 빠짐)
}

// 화면이 가질 수 있는 상태 (목록은 성공했을 때만 있음)
type State = { status: 'loading' } | { status: 'error' } | { status: 'success'; items: MyItem[] }

// 내가 등록한 부스·공연을 불러오는 훅
// "내 것만 주는 API"가 없어서, 축제마다 부스·공연 목록을 받아 userId가 나와 같은 것만 고름 (백엔드 안내)
export function useMyItems(userId: number) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async () => {
      const festivals = checkArray(await getFestivals())

      // 축제마다 부스·공연을 동시에 요청 (Promise.all: 모두 끝날 때까지 기다리고, 하나라도 실패하면 에러)
      const perFestival = await Promise.all(
        festivals.map(async (festival) => {
          const [booths, performances] = await Promise.all([
            getBooths(festival.id, null),
            getPerformances(festival.id),
          ])

          const myBooths = checkArray(booths)
            .filter((booth) => booth.userId === userId)
            .map((booth): MyItem => ({
              key: `booth-${booth.boothId}`,
              kind: 'booth',
              lead: booth.locationName ?? '미정',
              title: booth.name,
              detail: ['부스', festival.name, booth.categoryName].filter(Boolean).join(' · '),
            }))

          // 공연은 시작 시간 순서로
          const myPerformances = checkArray(performances)
            .filter((performance) => performance.userId === userId)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((performance): MyItem => ({
              key: `performance-${performance.id}`,
              kind: 'performance',
              lead: formatTime(performance.startTime),
              title: performance.performer,
              detail: ['공연', festival.name, performance.genre, getLocation(performance)]
                .filter(Boolean)
                .join(' · '),
            }))

          return [...myBooths, ...myPerformances]
        }),
      )
      return perFestival.flat() // 축제별 목록을 한 줄로 이어 붙임
    }

    load()
      .then((items) => {
        if (!ignore) setState({ status: 'success', items })
      })
      .catch((error: unknown) => {
        if (ignore) return
        console.error(error) // 자세한 원인은 개발자 도구에서만 확인
        setState({ status: 'error' })
      })

    return () => {
      ignore = true
    }
  }, [userId, tryCount])

  const retry = () => {
    setState({ status: 'loading' })
    setTryCount((count) => count + 1)
  }

  return { state, retry }
}

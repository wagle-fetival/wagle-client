import { useEffect, useState } from 'react'

import { getBooths } from '../apis/booth'
import { getFestivals } from '../apis/festival'
import { getPerformances } from '../apis/performance'
import type { Booth } from '../types/booth'
import { checkArray } from '../utils/checkArray'

// 내 정보 페이지 목록의 한 줄
export type MyItem = {
  key: string // 부스와 공연 번호가 겹칠 수 있어서 'booth-1', 'performance-1'처럼 만듦
  kind: 'booth' | 'performance'
  lead: string // 왼쪽 큰 글자: 부스·공연 모두 장소 이름 (없으면 '미정')
  title: string // 부스 이름 / 공연 팀 이름
  detail: string // '부스 · 동백제 · 음식' (없는 값은 빠짐)
  booth?: Booth // 부스 줄에만 있음 (포스터 버튼에서 씀)
}

// 화면이 가질 수 있는 상태 (목록은 성공했을 때만 있음)
type State = { status: 'loading' } | { status: 'error' } | { status: 'success'; items: MyItem[] }

// 장소 이름의 앞뒤 공백을 빼고, null이거나 빈 글자면 '미정'
const getLocationName = (locationName: string | null | undefined) => locationName?.trim() || '미정'

// 내가 등록한 부스·공연을 불러오는 훅
// "내 것만 주는 API"가 없어서, 축제마다 부스·공연 목록을 받아 userId가 나와 같은 것만 고름 (백엔드 안내)
export function useMyItems(userId: number) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async () => {
      // 축제 목록이 없으면 아무것도 할 수 없으니, 여기서 실패하면 전체 오류
      const festivals = checkArray(await getFestivals())

      // 축제마다 부스 요청 1개 + 공연 요청 1개를 따로 만듦 (요청별로 성공/실패를 나누기 위해)
      const requests = festivals.flatMap((festival) => [
        getBooths(festival.id, null).then((booths) =>
          checkArray(booths)
            .filter((booth) => booth.userId === userId)
            .map((booth): MyItem => ({
              key: `booth-${booth.boothId}`,
              kind: 'booth',
              lead: getLocationName(booth.locationName),
              title: booth.name,
              detail: ['부스', festival.name, booth.categoryName].filter(Boolean).join(' · '),
              booth,
            })),
        ),
        // 공연은 시작 시간 순서로 (시간은 화면에 표시하지 않음 - 팀 피드백)
        getPerformances(festival.id).then((performances) =>
          checkArray(performances)
            .filter((performance) => performance.userId === userId)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((performance): MyItem => ({
              key: `performance-${performance.id}`,
              kind: 'performance',
              lead: getLocationName(performance.locationName),
              title: performance.performer,
              detail: ['공연', festival.name, performance.genre].filter(Boolean).join(' · '),
            })),
        ),
      ])

      // allSettled: 일부가 실패해도 멈추지 않고, 모든 요청이 끝날 때까지 기다려 각각의 결과를 줌
      const results = await Promise.allSettled(requests)

      const items: MyItem[] = []
      let failCount = 0
      for (const result of results) {
        if (result.status === 'fulfilled') {
          items.push(...result.value) // 성공한 요청의 목록만 모음
        } else {
          failCount += 1
          console.error(result.reason) // 실패 원인은 개발자 도구에서만 확인
        }
      }

      // 요청이 있었는데 전부 실패했을 때만 오류 화면
      if (requests.length > 0 && failCount === requests.length) {
        throw new Error('부스·공연 목록 요청이 모두 실패했어요')
      }
      return items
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

import { useEffect, useState } from 'react'

import { findFestival } from '../apis/festival'
import { getHallOfFame } from '../apis/hallOfFame'
import { getTeams } from '../apis/team'
import type { HallOfFame } from '../types/hallOfFame'
import type { FestivalTeam } from '../types/team'
import { checkArray } from '../utils/checkArray'

// 화면에 줄 데이터
export type SportsHallOfFameData = {
  winners: HallOfFame[] // rank가 1인 기록만, 종목 이름(awardName) 가나다순
  teams: FestivalTeam[] | null // 참가 팀 이름 가나다순. null이면 참가 팀 요청만 실패한 것
}

// 화면이 가질 수 있는 상태 (데이터는 성공했을 때만 있음)
type State =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; data: SportsHallOfFameData }

// 한글 가나다순 비교 (localeCompare에 'ko'를 주면 한글 순서로 비교함)
const byKorean = (a: string, b: string) => a.localeCompare(b, 'ko')

// 체육대회 명예의 전당(종목별 1등)과 참가 팀을 불러오는 훅
export function useSportsHallOfFame() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async (): Promise<SportsHallOfFameData> => {
      // 축제 id는 코드에 쓰지 않고 이름으로 찾음 (같은 이름이 여러 해면 가장 최근 해)
      const festival = await findFestival('체육대회')
      // 체육대회 축제가 없으면 보여줄 결과도 팀도 없음 → 빈 화면
      if (!festival) return { winners: [], teams: [] }

      // 두 요청을 동시에 보내고, 하나가 실패해도 나머지 결과는 받음
      // (checkArray를 요청 안에 넣어서 이상한 응답도 그 요청의 실패로 처리)
      const [records, teams] = await Promise.allSettled([
        getHallOfFame(festival.id).then((list) => checkArray(list)),
        getTeams(festival.id).then((list) => checkArray(list)),
      ])

      // 명예의 전당이 실패하면 이 페이지에서 보여줄 게 없어서 전체 에러
      if (records.status === 'rejected') throw records.reason

      // 참가 팀만 실패하면 1등 카드는 보여주고 팀 자리에만 에러 표시 (null)
      if (teams.status === 'rejected') console.error(teams.reason)

      return {
        // 1등만 남기고 종목 이름 순서로
        winners: records.value
          .filter((record) => record.rank === 1)
          .sort((a, b) => byKorean(a.awardName, b.awardName)),
        teams:
          teams.status === 'fulfilled'
            ? teams.value.sort((a, b) => byKorean(a.name, b.name))
            : null,
      }
    }

    load()
      .then((data) => {
        if (!ignore) setState({ status: 'success', data })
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

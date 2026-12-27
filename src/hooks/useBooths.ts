import { useEffect, useState } from 'react'

import { getBooths } from '../apis/booth'
import { findFestival } from '../apis/festival'
import type { Booth, Grade } from '../types/booth'
import { checkArray } from '../utils/checkArray'

// 화면이 가질 수 있는 상태 (부스 목록은 성공했을 때만 있음)
type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'noFestival' } // 이름이 맞는 축제가 서버에 없음
  | { status: 'success'; booths: Booth[] }

// 축제 이름으로 축제를 찾고, 그 축제의 부스 목록을 불러오는 훅 (grade가 있으면 그 학년만)
export function useBooths(festivalName: string, grade: Grade | null) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 아래 useEffect가 다시 실행됨

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    const load = async () => {
      const festival = await findFestival(festivalName)
      if (!festival) return { status: 'noFestival' } as const

      const booths = checkArray(await getBooths(festival.id, grade))
      // TODO: 서버에 grade 조회가 배포되면 이 거르기는 없어도 됨 (배포 전에는 서버가 전체를 줌)
      const filtered = grade ? booths.filter((booth) => booth.grade === grade) : booths
      return { status: 'success', booths: filtered } as const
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
  }, [festivalName, grade, tryCount])

  const retry = () => {
    setState({ status: 'loading' })
    setTryCount((count) => count + 1)
  }

  // 포스터가 바뀐 부스만 목록에서 바꿈 (목록을 다시 불러오지 않아도 됨)
  const updatePoster = ({ boothId, posterUrl }: Booth) => {
    setState((prev) =>
      prev.status === 'success'
        ? {
            status: 'success',
            booths: prev.booths.map((booth) =>
              booth.boothId === boothId ? { ...booth, posterUrl } : booth,
            ),
          }
        : prev,
    )
  }

  return { state, retry, updatePoster }
}

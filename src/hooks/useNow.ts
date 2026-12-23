import { useEffect, useState } from 'react'

// 지금 시각을 돌려주는 훅: 정해진 시간(기본 30초)마다 다시 읽어서 화면을 새로 그림
// (공연 페이지의 "지금 15:12", "지금 공연 중", "18분 뒤"를 맞게 바꾸려고 씀)
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    // 페이지를 떠나면 타이머 정리
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}

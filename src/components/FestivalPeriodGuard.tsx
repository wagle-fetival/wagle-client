import type { ReactNode } from 'react'
import { isFestivalInPeriod } from '../utils/festivalPeriod'

export default function FestivalPeriodGuard({
  festivalName,
  children,
}: {
  festivalName: string
  children: ReactNode
}) {
  if (!isFestivalInPeriod(festivalName)) {
    return (
      <main className="grid min-h-screen place-items-center bg-wagle-paper px-6 text-center text-wg-primary">
        <p>축제 기간에만 이용할 수 있는 페이지예요.</p>
      </main>
    )
  }
  return <>{children}</>
}

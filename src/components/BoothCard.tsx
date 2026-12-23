import type { Booth } from '../types/booth'
import { Link } from 'react-router-dom'

type BoothCardProps = {
  booth: Booth
}

// 작은 이름표 (위치, 분류)
const BADGE =
  'inline-flex min-h-[22px] items-center rounded-md bg-wg-tint px-2 py-0.5 text-xs font-bold whitespace-nowrap text-wg-primary'

// 부스 카드: 위치·분류 이름표 + 부스 이름 + 설명
function BoothCard({ booth }: BoothCardProps) {
  return (
    <Link
      to={`/dongbaek/booths/${booth.boothId}`}
      aria-label={`${booth.name} 부스 상세 보기`}
      className="flex min-h-[143px] flex-col gap-2.5 rounded-2xl border border-wg-border bg-white p-6 transition-colors hover:border-wg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wg-primary"
    >
      <div className="flex flex-wrap gap-1.5">
        <span className={BADGE}>{booth.locationName ?? '위치 미정'}</span>
        {booth.categoryName && <span className={BADGE}>{booth.categoryName}</span>}
      </div>
      <h3 className="text-xl font-bold tracking-[-0.01em] text-wg-text">{booth.name}</h3>
      <p className="leading-[1.5] text-wg-sub">{booth.description}</p>
    </Link>
  )
}

export default BoothCard

import type { Booth } from '../types/booth'

type BoothCardProps = {
  // 카드에 필요한 값만 받음 (부스 등록의 미리보기에서도 씀)
  booth: Pick<Booth, 'name' | 'description' | 'locationName' | 'categoryName'>
}

// 작은 이름표 (위치, 분류): 높이 23px, 모서리 5px, 연한 갈색
const BADGE =
  'inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold whitespace-nowrap text-wg-primary'

// 부스 카드 (시안 DongHome.html): 위치·분류 이름표 + 부스 이름 + 설명
// 시안은 상세 페이지 링크인데 상세 페이지가 아직 없어서 누르지 않는 카드로 둠
function BoothCard({ booth }: BoothCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-wg-border bg-white px-6 py-5.5">
      <div className="flex flex-wrap gap-1.25">
        <span className={BADGE}>{booth.locationName ?? '위치 미정'}</span>
        {booth.categoryName && <span className={BADGE}>{booth.categoryName}</span>}
      </div>
      <div className="flex flex-col gap-1.25">
        <h3 className="text-[19px] font-bold tracking-[-0.01em] text-wg-primary">{booth.name}</h3>
        <p className="leading-[1.6] text-wg-sub">{booth.description}</p>
      </div>
    </article>
  )
}

export default BoothCard

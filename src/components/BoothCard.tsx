import type { Booth } from '../types/booth'

type BoothCardProps = {
  booth: Booth
}

// 부스 카드: 위치 이름표 + 부스 이름 + 설명
function BoothCard({ booth }: BoothCardProps) {
  return (
    <article className="rounded-2xl bg-white p-6 shadow-auth md:px-6 md:py-7">
      <span className="inline-block min-w-[74px] rounded-full bg-wagle-title px-4 text-center text-sm text-white">
        {booth.locationName ?? '위치 미정'}
      </span>
      <h3 className="mt-3 text-xl font-bold text-ink md:text-2xl">{booth.name}</h3>
      <p className="mt-2 font-semibold text-wagle-muted">{booth.description}</p>
    </article>
  )
}

export default BoothCard

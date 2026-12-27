import { useEffect, useRef, useState } from 'react'

import { toServerUrl } from '../../apis/client'
import FestivalLayout from '../../components/FestivalLayout'
import FestivalSidebar from '../../components/FestivalSidebar'
import { useBooths } from '../../hooks/useBooths'
import type { Booth } from '../../types/booth'

// 화면에 보여줄 포스터 한 장
type Poster = {
  id: number
  src: string // 서버 주소까지 붙은 이미지 주소
  place: string // 학년-반 (예: 1-1)
  name: string // 부스 이름
}

// '1학년 1반' → '1-1' (교실이 아닌 장소는 이름 그대로, 없으면 '위치 미정')
const toPlace = (locationName: string | null) =>
  locationName?.trim().replace(/^(\d)학년\s*(\d+)반$/, '$1-$2') || '위치 미정'

// 포스터가 있는 부스만 골라 학년-반 순서로 (numeric: 1-10이 1-2 뒤에 오게)
const toPosters = (booths: Booth[]): Poster[] =>
  booths
    .flatMap(({ boothId, posterUrl, locationName, name }) =>
      posterUrl
        ? [{ id: boothId, src: toServerUrl(posterUrl), place: toPlace(locationName), name }]
        : [],
    )
    .sort((a, b) => a.place.localeCompare(b.place, 'ko', { numeric: true }))

// 부스 포스터 보기 (방문자용): /festival/poster
export default function BoothPosterPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="poster" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            부스 포스터
          </h1>
          <p className="leading-[1.6] text-wg-sub">포스터를 누르면 크게 볼 수 있어요.</p>
        </div>
        <PosterList />
      </div>
    </FestivalLayout>
  )
}

// 불러오는 중 / 에러 / 포스터 없음 / 포스터 카드 중 하나를 보여줌
function PosterList() {
  const { state, retry } = useBooths('동백제', null)
  const [selected, setSelected] = useState<Poster | null>(null) // 크게 보고 있는 포스터

  if (state.status === 'loading') {
    return <p className="py-12 text-center text-wg-sub">포스터를 불러오고 있어요...</p>
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-wg-sub">
        <p>포스터를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
        >
          다시 시도
        </button>
      </div>
    )
  }

  // 동백제가 서버에 없을 때(noFestival)도 포스터가 없는 것과 같게 보여줌
  const posters = state.status === 'success' ? toPosters(state.booths) : []
  if (posters.length === 0) {
    return <p className="py-12 text-center text-wg-sub">아직 등록된 포스터가 없어요</p>
  }

  return (
    <>
      {/* 휴대폰 2칸, 넓은 화면 3칸 */}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4.75">
        {posters.map((poster) => (
          <li key={poster.id}>
            <button
              type="button"
              onClick={() => setSelected(poster)}
              className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-wg-border bg-white text-left transition-colors hover:border-wg-primary"
            >
              {/* object-contain: 가로·세로 비율이 달라도 포스터가 잘리지 않음 */}
              <img
                src={poster.src}
                alt={`${poster.name} 포스터`}
                loading="lazy"
                className="aspect-square w-full bg-wg-gray object-contain"
              />
              <span className="flex flex-col items-start gap-1.25 p-3.5 md:p-4.75">
                <span className="inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold text-wg-primary">
                  {poster.place}
                </span>
                <strong className="text-base font-bold text-wg-primary">{poster.name}</strong>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected && <PosterDialog poster={selected} onClose={() => setSelected(null)} />}
    </>
  )
}

// 포스터 크게 보기: 닫기 버튼, 바깥쪽 누르기, Esc 키로 닫힘 (dialog: 브라우저 기본 팝업 태그)
function PosterDialog({ poster, onClose }: { poster: Poster; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal() // 개발 모드에서 두 번 실행돼도 한 번만 엶
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${poster.name} 포스터 크게 보기`}
      onClose={onClose}
      onClick={(event) => {
        // 팝업 안쪽이 아니라 바깥 어두운 곳을 눌렀을 때만 닫음
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="m-auto max-w-[92vw] overflow-hidden rounded-xl bg-white text-sm text-wg-text backdrop:bg-black/70"
    >
      <div className="flex flex-col">
        <img
          src={poster.src}
          alt={`${poster.name} 포스터`}
          className="max-h-[75dvh] max-w-full object-contain"
        />
        <div className="flex items-center justify-between gap-4 p-4">
          <p className="font-bold text-wg-primary">
            {poster.place} · {poster.name}
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-10.25 shrink-0 items-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
          >
            닫기
          </button>
        </div>
      </div>
    </dialog>
  )
}

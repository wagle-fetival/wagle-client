import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { toServerUrl } from '../../apis/client'
import BoothPosterButtons from '../../components/BoothPosterButtons'
import FestivalLayout from '../../components/FestivalLayout'
import FestivalSidebar from '../../components/FestivalSidebar'
import { useBooths } from '../../hooks/useBooths'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useLoginState } from '../../hooks/useLoginState'
import type { Booth } from '../../types/booth'

// '1학년 1반' → '1-1' (교실이 아닌 장소는 이름 그대로, 없으면 '위치 미정')
const toPlace = ({ locationName }: Booth) =>
  locationName?.trim().replace(/^(\d)학년\s*(\d+)반$/, '$1-$2') || '위치 미정'

// 학년-반 순서로 정렬 (numeric: 1-10이 1-2 뒤에 오게)
const sortByPlace = (booths: Booth[]) =>
  [...booths].sort((a, b) => toPlace(a).localeCompare(toPlace(b), 'ko', { numeric: true }))

// 부스 포스터 보기: /festival/poster (방문자는 보기만, 관리자는 올리기·바꾸기·삭제도 가능)
export default function BoothPosterPage() {
  const loginState = useLoginState()

  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="poster" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        {/* 넓으면 왼쪽 제목 + 오른쪽 버튼, 좁으면 위아래로 */}
        <div className="flex flex-wrap items-end justify-between gap-x-8.5 gap-y-5">
          <div className="flex flex-col gap-1.25">
            <span className="font-bold text-wg-accent">동백제</span>
            <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
              부스 포스터
            </h1>
            <p className="leading-[1.6] text-wg-sub">포스터를 누르면 크게 볼 수 있어요.</p>
          </div>
          {/* 로그인 안 했으면 로그인 화면으로 (확인 중이면 /mypage가 한 번 더 확인함) */}
          <Link
            to={loginState === 'loggedOut' ? '/login' : '/mypage'}
            className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white"
          >
            내 부스 포스터 올리기
          </Link>
        </div>
        <PosterList />
      </div>
    </FestivalLayout>
  )
}

// 불러오는 중 / 에러 / 포스터 없음 / 포스터 카드 중 하나를 보여줌
function PosterList() {
  const { state, retry, updatePoster } = useBooths('동백제', null)
  const isAdmin = useIsAdmin()
  const [selected, setSelected] = useState<Booth | null>(null) // 크게 보고 있는 부스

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

  // 관리자는 모든 부스, 나머지는 포스터가 있는 부스만
  // 동백제가 서버에 없을 때(noFestival)도 포스터가 없는 것과 같게 보여줌
  const allBooths = state.status === 'success' ? state.booths : []
  const booths = sortByPlace(isAdmin ? allBooths : allBooths.filter((booth) => booth.posterUrl))
  if (booths.length === 0) {
    return <p className="py-12 text-center text-wg-sub">아직 등록된 포스터가 없어요</p>
  }

  return (
    <>
      {/* 휴대폰 2칸, 넓은 화면 3칸 */}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4.75">
        {booths.map((booth) => (
          <li
            key={booth.boothId}
            className="flex flex-col overflow-hidden rounded-xl border border-wg-border bg-white transition-colors hover:border-wg-primary"
          >
            <PosterCard booth={booth} onOpen={() => setSelected(booth)} />
            {isAdmin && (
              <div className="mt-auto px-3.5 pb-3.5 md:px-4.75 md:pb-4.75">
                <BoothPosterButtons booth={booth} onChange={updatePoster} />
              </div>
            )}
          </li>
        ))}
      </ul>
      {selected && <PosterDialog booth={selected} onClose={() => setSelected(null)} />}
    </>
  )
}

// 카드 내용: 포스터 + 학년-반 + 부스 이름. 포스터가 있으면 눌러서 크게 볼 수 있음
function PosterCard({ booth, onOpen }: { booth: Booth; onOpen: () => void }) {
  const info = (
    <span className="flex flex-col items-start gap-1.25 p-3.5 md:p-4.75">
      <span className="inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold text-wg-primary">
        {toPlace(booth)}
      </span>
      <strong className="text-base font-bold text-wg-primary">{booth.name}</strong>
    </span>
  )

  // 포스터가 없는 부스 (관리자에게만 보임)
  if (!booth.posterUrl) {
    return (
      <div className="flex flex-col">
        <span className="grid aspect-square w-full place-items-center bg-wg-gray text-wg-sub">
          포스터 없음
        </span>
        {info}
      </div>
    )
  }

  return (
    <button type="button" onClick={onOpen} className="flex cursor-pointer flex-col text-left">
      {/* object-contain: 가로·세로 비율이 달라도 포스터가 잘리지 않음 */}
      <img
        src={toServerUrl(booth.posterUrl)}
        alt={`${booth.name} 포스터`}
        loading="lazy"
        className="aspect-square w-full bg-wg-gray object-contain"
      />
      {info}
    </button>
  )
}

// 포스터 크게 보기: 닫기 버튼, 바깥쪽 누르기, Esc 키로 닫힘 (dialog: 브라우저 기본 팝업 태그)
function PosterDialog({ booth, onClose }: { booth: Booth; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal() // 개발 모드에서 두 번 실행돼도 한 번만 엶
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${booth.name} 포스터 크게 보기`}
      onClose={onClose}
      onClick={(event) => {
        // 팝업 안쪽이 아니라 바깥 어두운 곳을 눌렀을 때만 닫음
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="m-auto max-w-[92vw] overflow-hidden rounded-xl bg-white text-sm text-wg-text backdrop:bg-black/70"
    >
      <div className="flex flex-col">
        <img
          src={toServerUrl(booth.posterUrl ?? '')}
          alt={`${booth.name} 포스터`}
          className="max-h-[75dvh] max-w-full object-contain"
        />
        <div className="flex items-center justify-between gap-4 p-4">
          <p className="font-bold text-wg-primary">
            {toPlace(booth)} · {booth.name}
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

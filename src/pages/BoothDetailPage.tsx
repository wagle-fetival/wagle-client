import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import heartIcon from '../assets/redesign/heart.svg'
import locationIcon from '../assets/redesign/location.svg'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import { useBooths } from '../hooks/useBooths'
import type { Grade } from '../types/booth'

const gradeFromBooth = (grade: Grade | null): Grade | null => grade

function BoothDetailPage() {
  const { boothId } = useParams()
  const id = Number(boothId)
  const { state, retry } = useBooths('동백제', null)
  const [saved, setSaved] = useState(false)

  const booth = state.status === 'success' ? state.booths.find((item) => item.boothId === id) : null
  const activeGrade = booth ? gradeFromBooth(booth.grade) : null
  const active = activeGrade ? (`grade-${activeGrade}` as const) : 'booths'

  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active={active} />}>
      <div className="flex flex-col gap-6 pb-8 text-sm break-keep text-wg-text">
        <Link
          to={activeGrade ? `/dongbaek?grade=${activeGrade}` : '/dongbaek'}
          className="text-[13px] text-[#a8a29e] hover:text-wg-primary"
        >
          {activeGrade ? `${activeGrade}학년 부스` : '부스 보기'}
          {booth && `  /  ${booth.name}`}
        </Link>

        {state.status === 'loading' && (
          <div role="status" className="grid gap-6 md:grid-cols-2">
            <span className="sr-only">부스 정보를 불러오는 중이에요</span>
            <div className="h-40 animate-pulse rounded-2xl bg-wg-gray" />
            <div className="h-40 animate-pulse rounded-2xl bg-wg-gray" />
          </div>
        )}

        {state.status === 'error' && (
          <div
            role="alert"
            className="rounded-2xl border border-wg-border bg-white px-6 py-12 text-center"
          >
            <p className="font-semibold">부스 정보를 불러오지 못했어요.</p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 rounded-[10px] bg-wg-primary px-5 py-3 font-bold text-white"
            >
              다시 시도
            </button>
          </div>
        )}

        {state.status === 'noFestival' && (
          <div
            role="status"
            className="rounded-2xl border border-wg-border bg-white px-6 py-12 text-center text-wg-sub"
          >
            동백제 부스 정보가 아직 준비되지 않았어요.
          </div>
        )}

        {state.status === 'success' && !booth && (
          <div
            role="status"
            className="rounded-2xl border border-wg-border bg-white px-6 py-12 text-center"
          >
            <h1 className="text-2xl font-bold">부스를 찾을 수 없어요.</h1>
            <p className="mt-2 text-wg-sub">삭제되었거나 주소가 변경된 부스일 수 있어요.</p>
            <Link
              to="/dongbaek"
              className="mt-5 inline-flex rounded-[10px] bg-wg-primary px-5 py-3 font-bold text-white"
            >
              부스 목록으로
            </Link>
          </div>
        )}

        {booth && (
          <>
            <section className="flex flex-wrap items-end justify-between gap-5">
              <div className="flex min-w-0 flex-col items-start gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-wg-tint px-2 py-1 text-xs font-bold text-wg-primary">
                    {booth.locationName ?? '위치 미정'}
                  </span>
                  {booth.categoryName && (
                    <span className="rounded-md bg-wg-tint px-2 py-1 text-xs font-bold text-wg-primary">
                      {booth.categoryName}
                    </span>
                  )}
                </div>
                <h1 className="text-4xl leading-[1.3] font-bold tracking-[-0.02em]">
                  {booth.name}
                </h1>
                <p className="text-base text-wg-sub">{booth.description}</p>
                <span className="inline-flex items-center gap-1.5 text-sm text-wg-sub">
                  <img src={locationIcon} alt="" aria-hidden="true" className="size-4" />
                  {booth.locationName ?? '위치 미정'}
                </span>
              </div>
              <button
                type="button"
                aria-pressed={saved}
                onClick={() => setSaved((value) => !value)}
                className="inline-flex items-center gap-2 rounded-[10px] border border-wg-border bg-white px-4 py-2.5 font-medium transition-colors hover:border-wg-primary"
              >
                <img src={heartIcon} alt="" aria-hidden="true" className="size-4" />
                {saved ? '찜했어요' : '찜하기'}
              </button>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="min-h-[230px] rounded-2xl border border-wg-border bg-white p-6">
                <h2 className="font-bold">부스 설명</h2>
                <p className="mt-4 leading-6 text-wg-sub">
                  {booth.description || '등록된 설명이 없어요.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {booth.categoryName && (
                    <span className="rounded-full bg-wg-gray px-2.5 py-1 text-[13px] text-wg-sub">
                      {booth.categoryName}
                    </span>
                  )}
                  {booth.grade && (
                    <span className="rounded-full bg-wg-gray px-2.5 py-1 text-[13px] text-wg-sub">
                      {booth.grade}학년
                    </span>
                  )}
                </div>
              </section>

              <section className="min-h-[230px] rounded-2xl border border-wg-border bg-white p-6">
                <h2 className="font-bold">대표 메뉴</h2>
                <p className="mt-5 border-t border-wg-border pt-4 leading-6 text-wg-sub">
                  메뉴 정보는 부스 운영자가 등록하면 여기에 표시돼요.
                </p>
              </section>
            </div>

            <section className="rounded-2xl border border-wg-border bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-base font-bold">
                  후기 <span className="ml-1 font-medium text-[#a8a29e]">0</span>
                </h2>
                <Link
                  to="/login"
                  className="rounded-[10px] bg-wg-primary px-4 py-2.5 font-bold text-white"
                >
                  로그인하고 후기 쓰기
                </Link>
              </div>
              <div className="mt-5 border-t border-wg-border py-8 text-center text-wg-sub">
                후기가 아직 없어요. 다녀온 뒤 첫 후기를 남겨주세요.
              </div>
            </section>
          </>
        )}
      </div>
    </FestivalLayout>
  )
}

export default BoothDetailPage

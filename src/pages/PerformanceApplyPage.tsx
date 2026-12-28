import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPerformance } from '../apis/performance'
import { findFestival } from '../apis/festival'
import { getMe } from '../apis/user'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import Input from '../components/Input'
import TextArea from '../components/TextArea'

function PerformanceApplyPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const getValue = (id: string) =>
    (
      document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    )?.value.trim() ?? ''
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const [festival, me] = await Promise.all([findFestival('동백제'), getMe()])
      if (!festival) throw new Error('동백제 정보를 찾을 수 없어요.')
      await createPerformance({
        festivalId: festival.id,
        userId: me.userId,
        performer: getValue('performance-team'),
        genre: getValue('performance-type'),
        description: getValue('performance-detail'),
        password: getValue('performance-password'),
      })
      navigate('/performances')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '공연 신청에 실패했어요.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="performance-apply" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제 · 공연</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            공연 신청하기
          </h1>
          <p className="leading-[1.6] text-wg-sub">동백제 무대에 오를 팀의 정보를 작성해주세요.</p>
        </div>

        <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">
          <form
            className="rounded-xl border border-wg-border bg-white p-5 shadow-card sm:p-7 lg:p-8"
            onSubmit={submit}
          >
            <div className="border-b border-wg-line pb-5">
              <span className="text-xs font-bold tracking-[0.16em] text-wg-accent">
                STAGE APPLICATION
              </span>
              <h2 className="mt-2 text-xl font-bold text-wg-primary">신청서 작성</h2>
              <p className="mt-2 text-sm leading-6 text-wg-sub">
                공연 팀과 무대 정보를 입력하면 담당자가 확인합니다.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input id="performance-team" label="팀 이름" placeholder="예: GSM 밴드부" required />
              <Input id="performance-leader" label="대표자" placeholder="대표자 이름" required />
              <Input
                id="performance-phone"
                label="연락처"
                placeholder="010-0000-0000"
                type="tel"
                required
              />
              <label className="flex min-w-0 flex-col gap-1.75">
                <span className="text-[13px] font-bold">공연 유형</span>
                <select
                  id="performance-type"
                  required
                  defaultValue=""
                  className="min-h-10.5 w-full rounded-wg-btn border border-wg-border bg-white px-3.5 py-2.5 text-sm text-wg-text outline-none focus:border-wg-primary"
                >
                  <option value="" disabled>
                    공연 유형을 선택해주세요
                  </option>
                  <option>밴드</option>
                  <option>댄스</option>
                  <option>보컬</option>
                  <option>기타</option>
                </select>
              </label>
              <Input
                id="performance-members"
                label="공연 인원"
                placeholder="예: 5명"
                inputMode="numeric"
                required
              />
              <TextArea
                id="performance-detail"
                label="상세 내용"
                placeholder="공연 내용과 필요한 장비를 소개해주세요."
                className="sm:col-span-2"
                required
              />
              <Input id="performance-password" label="수정용 비밀번호" type="password" required />
            </div>
            {error && <p className="mt-4 text-sm font-semibold text-wg-danger">{error}</p>}

            <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-6 font-semibold text-wg-primary"
              >
                임시 저장
              </button>
              <button
                type="submit"
                className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn bg-wg-primary px-6 font-semibold text-white"
              >
                {busy ? '신청 중...' : '신청하기'}
              </button>
            </div>
          </form>

          <aside className="rounded-xl border border-wg-border bg-wg-tint p-5 lg:p-6">
            <h2 className="font-bold text-wg-primary">신청 안내</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-wg-sub">
              <li className="flex gap-2">
                <span className="font-bold text-wg-accent">01</span>
                공연 신청 정보를 입력해주세요.
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-wg-accent">02</span>
                담당자가 신청 내용을 확인합니다.
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-wg-accent">03</span>
                승인 결과를 안내해드립니다.
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-wg-accent">04</span>
                신청 완료 후 수정할 수 있습니다.
              </li>
            </ol>
          </aside>
        </div>
      </div>
    </FestivalLayout>
  )
}

export default PerformanceApplyPage

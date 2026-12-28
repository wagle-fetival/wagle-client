import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createBooth } from '../../apis/booth'
import { findFestival } from '../../apis/festival'
import { getCategories } from '../../apis/category'
import { getLocations } from '../../apis/location'
import { getMe } from '../../apis/user'
import Input from '../../components/Input'
import TextArea from '../../components/TextArea'

export default function BoothForm() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const value = (id: string) =>
    (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement)?.value.trim() ?? ''
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const [festival, me, categories, locations] = await Promise.all([
        findFestival('동백제'),
        getMe(),
        getCategories(),
        getLocations(),
      ])
      if (!festival || !categories[0] || !locations[0])
        throw new Error('축제 분류 또는 위치 정보를 찾을 수 없어요.')
      await createBooth({
        festivalId: festival.id,
        userId: me.userId,
        categoryId: categories[0].id,
        locationId: locations[0].id,
        name: value('booth-name'),
        description: value('booth-description'),
      })
      navigate('/dongbaek')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '부스 신청에 실패했어요.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">
      <form
        className="rounded-xl border border-wg-border bg-white p-5 shadow-card sm:p-7 lg:p-8"
        onSubmit={submit}
      >
        <div className="border-b border-wg-line pb-5">
          <span className="text-xs font-bold tracking-[0.16em] text-wg-accent">BOOTH INFO</span>
          <h2 className="mt-2 text-xl font-bold text-wg-primary">신청서 작성</h2>
          <p className="mt-2 text-sm leading-6 text-wg-sub">
            담당자가 확인할 수 있도록 부스 정보를 정확하게 작성해주세요.
          </p>
        </div>
        {error && <p className="mt-4 text-sm font-semibold text-wg-danger">{error}</p>}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input id="booth-team" label="팀 이름" placeholder="예: GSM 창업 동아리" required />
          <Input id="booth-name" label="부스 이름" placeholder="예: 미니 게임존" required />
          <Input id="booth-contact" label="담당자" placeholder="담당자 이름" required />
          <Input id="booth-phone" label="연락처" placeholder="010-0000-0000" type="tel" required />
          <TextArea
            id="booth-description"
            label="부스 소개"
            placeholder="부스에서 진행할 활동과 참여 방법을 소개해주세요."
            className="sm:col-span-2"
            required
          />
        </div>
        <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Link
            to="/dongbaek"
            className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-6 font-semibold text-wg-primary"
          >
            취소
          </Link>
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
            <span className="font-bold text-wg-accent">01</span>부스 정보를 작성해주세요.
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-wg-accent">02</span>신청서를 제출하면 담당자가
            확인합니다.
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-wg-accent">03</span>세부 위치와 운영 시간은 추후
            안내됩니다.
          </li>
        </ol>
      </aside>
    </div>
  )
}

import { Link } from 'react-router-dom'
import Input from '../../components/Input'
import TextArea from '../../components/TextArea'

export default function BoothForm() {
  return (
    <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">
      <form
        className="rounded-xl border border-wg-border bg-white p-5 shadow-card sm:p-7 lg:p-8"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="border-b border-wg-line pb-5">
          <span className="text-xs font-bold tracking-[0.16em] text-wg-accent">BOOTH INFO</span>
          <h2 className="mt-2 text-xl font-bold text-wg-primary">신청서 작성</h2>
          <p className="mt-2 text-sm leading-6 text-wg-sub">
            담당자가 확인할 수 있도록 부스 정보를 정확하게 작성해주세요.
          </p>
        </div>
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
            신청하기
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

import { Link } from 'react-router-dom'
function Field({
  label,
  placeholder,
  type = 'text',
}: {
  label: string
  placeholder: string
  type?: string
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-wagle-brown">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#eadbca] bg-[#fffaf3] px-4 py-3 outline-none focus:border-wagle-taupe focus:ring-2 focus:ring-wagle-taupe/20"
      />
    </label>
  )
}
export default function FestivalForm({
  edit = false,
  cancelTo = edit ? '/festival/booth' : '/',
}: {
  edit?: boolean
  cancelTo?: string
}) {
  return (
    <form
      className="rounded-3xl bg-white p-6 shadow-card md:p-10"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="border-b border-[#eee5db] pb-6">
        <h3 className="text-lg font-bold text-wagle-brown">기본 정보</h3>
        <p className="mt-2 text-sm text-wagle-muted">공연팀과 담당자 정보를 확인해주세요.</p>
      </div>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <Field label="공연 제목" placeholder="공연 제목을 입력해주세요" />
        <Field label="팀 이름" placeholder="팀 이름을 입력해주세요" />
        <Field label="담당자" placeholder="담당자 이름" />
        <Field label="연락처" placeholder="010-0000-0000" type="tel" />
        <label className="block md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-wagle-brown">공연 소개</span>
          <textarea
            placeholder="공연 내용을 소개해주세요"
            className="min-h-32 w-full resize-y rounded-xl border border-[#eadbca] bg-[#fffaf3] px-4 py-3 outline-none focus:border-wagle-taupe"
          />
        </label>
      </div>
      <div className="mt-8 rounded-2xl bg-[#fffaf3] px-5 py-4 text-sm leading-6 text-wagle-muted">
        <strong className="text-wagle-brown">수정 안내</strong>
        <p className="mt-1">변경한 내용을 저장하면 기존 신청 내용에 바로 반영됩니다.</p>
      </div>
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="submit"
          className="rounded-wg-btn bg-wg-primary px-7 py-3 font-bold text-white transition-colors hover:bg-wg-primary/90"
        >
          {edit ? '수정하기' : '신청하기'}
        </button>
        <Link
          to={cancelTo}
          className="rounded-wg-btn border border-wg-outline bg-white px-7 py-3 text-center font-bold text-wagle-brown"
        >
          취소
        </Link>
      </div>
    </form>
  )
}

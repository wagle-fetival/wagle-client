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
      <h2 className="text-2xl font-bold text-wagle-brown">
        {edit ? '공연 신청 내용 수정' : '공연 신청'}
      </h2>
      <p className="mt-2 text-sm text-wagle-muted">
        공연 정보를 입력하고 신청 내용을 확인해주세요.
      </p>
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
      <div className="mt-7 flex gap-3">
        <button
          type="submit"
          className="rounded-full bg-wagle-brown px-7 py-3 font-bold text-white"
        >
          {edit ? '수정하기' : '신청하기'}
        </button>
        <Link
          to={cancelTo}
          className="rounded-full bg-[#f3e9dd] px-7 py-3 font-bold text-wagle-brown"
        >
          취소
        </Link>
      </div>
    </form>
  )
}

import { Link, useNavigate, useParams } from 'react-router-dom'

const items = [
  { key: 'booth', title: '이벤트 부스', icon: '▱' },
  { key: 'apply', title: '공연 신청', icon: '▱' },
  { key: 'edit', title: '공연 신청 내용 수정', icon: '▱' },
  { key: 'poster', title: '부스 포스터 보기', icon: '▱' },
]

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

function FormCard({ edit = false }: { edit?: boolean }) {
  return (
    <form className="rounded-3xl bg-white p-6 shadow-card md:p-10">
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
          to="/festival/apply"
          className="rounded-full bg-[#f3e9dd] px-7 py-3 font-bold text-wagle-brown"
        >
          취소
        </Link>
      </div>
    </form>
  )
}

export default function FestivalManagementPage() {
  const { section = 'booth' } = useParams()
  const navigate = useNavigate()
  const active = items.some((item) => item.key === section) ? section : 'booth'
  return (
    <div className="min-h-screen bg-wagle-paper text-wagle-brown">
      <header className="border-b border-wagle-line bg-white/80 px-5 py-5 md:px-12">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="text-xl font-extrabold">
            와글
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="rounded-full bg-wagle-brown px-4 py-2 text-sm font-bold text-white"
          >
            뒤로가기
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 md:px-12 md:py-14">
        <h1 className="text-3xl font-extrabold md:text-5xl">축제 신청 관리</h1>
        <p className="mt-3 text-wagle-muted">이벤트와 공연에 대한 신청 내용을 관리해보세요.</p>
        <div className="mt-9 grid gap-8 lg:grid-cols-[280px_1fr]">
          <nav
            aria-label="축제 관리 메뉴"
            className="h-fit overflow-hidden rounded-2xl border border-[#eadbca] bg-white shadow-card lg:sticky lg:top-6"
          >
            {items.map((item) => (
              <Link
                key={item.key}
                to={`/festival/${item.key}`}
                className={`flex min-h-16 items-center gap-3 border-b border-[#eee5db] px-5 py-4 font-bold last:border-0 transition ${active === item.key ? 'border-l-4 border-l-wagle-brown bg-[#f1e8dc] text-wagle-brown' : 'text-[#75695d] hover:bg-[#fffaf3]'}`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span>{item.title}</span>
              </Link>
            ))}
          </nav>
          <section>
            {active === 'apply' && <FormCard />}
            {active === 'edit' && <FormCard edit />}
            {active === 'poster' && (
              <div className="rounded-3xl bg-white p-6 shadow-card md:p-10">
                <h2 className="text-2xl font-bold">부스 포스터 보기</h2>
                <div className="mt-6 grid min-h-80 place-items-center rounded-2xl border-2 border-dashed border-[#e6d5c0] bg-[#fffaf3] text-center text-wagle-muted">
                  <div>
                    <div className="text-6xl">🖼️</div>
                    <p className="mt-3">등록된 부스 포스터가 없습니다.</p>
                    <button className="mt-5 rounded-full bg-wagle-brown px-6 py-3 font-bold text-white">
                      포스터 업로드
                    </button>
                  </div>
                </div>
              </div>
            )}
            {active === 'booth' && <FormCard />}
          </section>
        </div>
      </main>
    </div>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

type Page =
  | 'home'
  | 'devfest'
  | 'ape'
  | 'dongbaek'
  | 'mypage'
  | 'sports'
  | 'chat'
  | 'performances'
  | 'performance-register'
type BoothView = 'booths' | 'register' | 'confirm' | 'performances' | 'performance-register'
type Application = {
  team: string
  boothName: string
  category: string
  location: string
  description: string
  contact: string
  phone: string
}

const navItems: { id: Page; label: string }[] = [
  { id: 'ape', label: 'Idea Festival' },
  { id: 'devfest', label: 'DevFest' },
  { id: 'dongbaek', label: '동백제' },
  { id: 'sports', label: '체육대회' },
]

const devfestTeams = [
  ['Haribo', '홍보·기획팀'],
  ['ENT', '엔터테인먼트'],
  ['오일공부', '개발 동아리'],
  ['낭만실현부', '학생 자치팀'],
  ['모자이크', '디자인팀'],
  ['더모먼트', '미디어팀'],
  ['MOM', '음악 동아리'],
  ['GSMSV', '영상 제작팀'],
  ['워셔', '메이커 동아리'],
  ['8x8 Labs', '개발 동아리'],
  ['VOID', '게임 개발팀'],
  ['cowork', '프로젝트 팀'],
  ['const', '웹 개발팀'],
  ['왕꼬막상회', '창업 동아리'],
]

const apeTeams = [
  ['피니온', '전민서 외 3명'],
  ['와구리다', '채송훈 외 3명'],
  ['플러딩', '프로젝트 팀'],
  ['THE', '창업 동아리'],
  ['스타트업', '창업 동아리'],
  ['8x8 Labs', '개발 동아리'],
]

const booths = [
  ['1-1', '라면가게', '꼬들꼬들한 라면판니다'],
  ['1-2', '풍선다트', '풍선을 터트리면 푸짐한 상품이!'],
  ['1-3', '슬라임카페', '중독성 있는 슬라임 만들기'],
  ['1-4', '동물원', '귀여운 동물 친구들과 행복한 시간'],
]

function pageFromHash(): Page {
  const key = window.location.hash.replace('#', '').split('/')[0] as Page
  return [
    'home',
    'devfest',
    'ape',
    'dongbaek',
    'mypage',
    'sports',
    'chat',
    'performances',
    'performance-register',
  ].includes(key)
    ? key
    : 'home'
}

function readApplication(): Application | null {
  try {
    const value = localStorage.getItem('wagle_booth_application')
    return value ? (JSON.parse(value) as Application) : null
  } catch {
    return null
  }
}

function MainPage() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [boothView, setBoothView] = useState<BoothView>('booths')
  const [application, setApplication] = useState<Application | null>(readApplication)
  const [query, setQuery] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const [grade, setGrade] = useState<'all' | '1' | '2' | '3'>('all')
  const [selectedBooth, setSelectedBooth] = useState<string | null>(null)

  useEffect(() => {
    const sync = () => {
      setPage(pageFromHash())
      const booth = window.location.hash.match(/#dongbaek\/booth\/(.+)$/)?.[1]
      setSelectedBooth(booth ?? null)
      const target = window.location.hash.split('/')[1]
      if (target === 'register') setBoothView('register')
      else if (target === 'performances') setBoothView('performances')
      else if (target === 'performance-register') setBoothView('performance-register')
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = Object.fromEntries(form.entries()) as Application
    localStorage.setItem('wagle_booth_application', JSON.stringify(value))
    setApplication(value)
    setBoothView('confirm')
  }

  function cancelApplication() {
    localStorage.removeItem('wagle_booth_application')
    setApplication(null)
  }

  const activeTeams = page === 'ape' ? apeTeams : devfestTeams
  const filteredTeams = activeTeams.filter(([name, detail]) =>
    `${name} ${detail}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-wagle-paper text-wagle-brown">
      {page !== 'home' && (
        <aside className="fixed bottom-0 left-0 top-[115px] z-30 hidden w-[279px] border-r border-wagle-line bg-[#fdfbf8] px-[22px] pt-[76px] lg:block">
          <div className="space-y-10 text-[20px] font-semibold text-wagle-brown">
            <div>
              <p className="mb-4 text-[20px] font-extrabold text-wagle-muted">☷ 카테고리</p>
              <a href="#dongbaek" className="mb-2 block hover:text-wagle-taupe">
                ⌖ 부스 보기
              </a>
              <div className="ml-4 space-y-2 text-[18px] text-wagle-muted">
                <button
                  onClick={() => {
                    setGrade('1')
                    setBoothView('booths')
                    window.location.hash = '#dongbaek'
                  }}
                  className={`block w-full rounded-full px-3 py-1 text-left ${page === 'dongbaek' && grade === '1' ? 'bg-wagle-taupe text-white' : ''}`}
                >
                  1학년
                </button>
                <button
                  onClick={() => {
                    setGrade('2')
                    setBoothView('booths')
                    window.location.hash = '#dongbaek'
                  }}
                  className={`block w-full rounded-full px-3 py-1 text-left ${page === 'dongbaek' && grade === '2' ? 'bg-wagle-taupe text-white' : ''}`}
                >
                  2학년
                </button>
                <button
                  onClick={() => {
                    setGrade('3')
                    setBoothView('booths')
                    window.location.hash = '#dongbaek'
                  }}
                  className={`block w-full rounded-full px-3 py-1 text-left ${page === 'dongbaek' && grade === '3' ? 'bg-wagle-taupe text-white' : ''}`}
                >
                  3학년
                </button>
                <a
                  href="#dongbaek/register"
                  className={`block rounded-full px-2 py-1 text-center text-[16px] ${page === 'dongbaek' && boothView === 'register' ? 'bg-wagle-taupe text-white' : 'text-wagle-muted'}`}
                >
                  부스 신청하기
                </a>
              </div>
            </div>
            <div>
              <p className="mb-3 text-[20px] font-extrabold">♧ 공연</p>
              <div className="ml-4 space-y-2 text-[18px] text-wagle-muted">
                <a
                  href="#performances"
                  className={`block rounded-full px-3 py-1 ${page === 'performances' ? 'bg-wagle-taupe text-white' : ''}`}
                >
                  공연 정보
                </a>
                <a
                  href="#performance-register"
                  className={`block rounded-full px-3 py-1 ${page === 'performance-register' ? 'bg-wagle-taupe text-white' : ''}`}
                >
                  공연 신청하기
                </a>
              </div>
            </div>
            <div>
              <a
                href={page === 'dongbaek' ? '#dongbaek' : '#ape'}
                className="block text-[20px] font-extrabold"
              >
                ♕ {page === 'dongbaek' ? '이벤트 부스' : '명예의 전당'}
              </a>
            </div>
            <div>
              <a href="#home" className="block text-[20px] font-extrabold">
                ⓘ 안내
              </a>
            </div>
            <div>
              <a href="#chat" className="block text-[20px] font-extrabold">
                ▣ 실시간 채팅
              </a>
            </div>
          </div>
        </aside>
      )}
      <header className="sticky top-0 z-20 flex h-[115px] items-center justify-between border-b border-wagle-line bg-wagle-paper/95 px-4 backdrop-blur md:px-[3%]">
        <a href="#home" aria-label="와글 메인" className="flex w-[150px] items-center md:w-[240px]">
          <img src="/logo.png" alt="와글" className="h-auto w-full object-contain" />
        </a>
        <nav
          aria-label="축제 메뉴"
          className="hidden flex-1 items-center justify-center gap-3 lg:flex xl:gap-10"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`rounded-full px-4 py-3 text-base font-semibold transition xl:text-xl ${page === item.id ? 'bg-wagle-taupe text-white' : 'text-wagle-brown hover:bg-wagle-taupe/10'}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        {/* shrink-0: 좁은 화면에서 글자 대신 로고가 줄어들게 함 */}
        <div className="flex shrink-0 items-center gap-3">
          {/* 휴대폰에서는 글자와 간격을 작게, md(768px) 이상은 기존 크기 */}
          <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap md:gap-2 md:text-sm">
            {/* 로그인·회원가입은 별도 페이지라서 Link로 이동 */}
            <Link to="/login" className="text-wagle-brown hover:text-wagle-taupe">
              로그인
            </Link>
            <span className="text-wagle-line">|</span>
            <Link to="/signup" className="text-wagle-taupe hover:text-wagle-brown">
              회원가입
            </Link>
          </div>
          <a
            href="#mypage"
            aria-label="마이페이지"
            className="grid size-11 place-items-center rounded-full bg-[#f0e5d9] text-2xl md:size-14"
          >
            👤
          </a>
        </div>
      </header>

      <main
        className={`mx-auto max-w-[1440px] px-5 pb-28 lg:max-w-none lg:px-[115px] ${page === 'home' ? '' : 'lg:ml-[279px]'}`}
      >
        {page === 'home' && <HomePage />}
        {(page === 'ape' || page === 'devfest') && (
          <FestivalPage
            title={page === 'ape' ? 'Idea Festival' : 'DevFest'}
            tag={page === 'ape' ? 'Idea Festival' : '소마고 축제'}
            subtitle={
              page === 'ape'
                ? '아이디어를 나누고 새로운 팀을 만나보세요'
                : '학생들의 프로젝트와 팀을 만나보세요'
            }
            list={filteredTeams}
            query={query}
            onQueryChange={setQuery}
          />
        )}
        {page === 'dongbaek' && (
          <DongbaekPage
            view={boothView}
            grade={grade}
            selectedBooth={selectedBooth}
            onSelectBooth={(tag) => {
              setSelectedBooth(tag)
              window.location.hash = tag ? `#dongbaek/booth/${tag}` : '#dongbaek'
            }}
            onViewChange={setBoothView}
            application={application}
            onSubmit={submitApplication}
            onCancel={cancelApplication}
          />
        )}
        {page === 'performances' && <PerformanceInfo />}
        {page === 'performance-register' && <PerformanceRegister />}
        {page === 'mypage' && (
          <MyPage
            application={application}
            onShowApplication={() => {
              setBoothView('confirm')
              window.location.hash = '#dongbaek'
            }}
            saved={profileSaved}
            onSave={() => {
              setProfileSaved(true)
              window.setTimeout(() => setProfileSaved(false), 1600)
            }}
          />
        )}
        {page === 'sports' && (
          <>
            <Hero title="체육대회" subtitle="함께 뛰고 즐기는 GSM 체육대회" />
            <div className="rounded-3xl bg-white p-8 text-wagle-muted shadow-card">
              경기 일정과 참여 정보를 확인해보세요.
            </div>
          </>
        )}
        {page === 'chat' && (
          <section className="mx-auto mt-12 max-w-3xl rounded-3xl bg-white p-10 text-center shadow-card">
            <h1 className="text-3xl font-extrabold">실시간 채팅</h1>
            <p className="mt-4 text-wagle-muted">실시간 채팅 기능을 준비 중입니다.</p>
          </section>
        )}
      </main>

      <nav
        aria-label="빠른 메뉴"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-wagle-line bg-white px-1 pb-[max(10px,env(safe-area-inset-bottom))] pt-3 text-xs font-semibold lg:hidden"
      >
        {(
          [
            ['home', '홈'],
            ['devfest', 'DevFest'],
            ['ape', '아페'],
            ['dongbaek', '동백제'],
            ['mypage', 'MY'],
          ] as [Page, string][]
        ).map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={page === id ? 'text-wagle-taupe' : 'text-wagle-brown'}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  )
}

function Hero({
  title,
  subtitle,
  tag = '소마고 축제',
}: {
  title: string
  subtitle: string
  tag?: string
}) {
  return (
    <section className="relative isolate my-7 flex h-[190px] items-center overflow-hidden rounded-[22px] bg-wagle-cream px-6 md:my-[66px] md:h-[220px] md:px-[6%]">
      <span
        aria-hidden="true"
        className="absolute -right-4 top-2 -z-10 rotate-[-18deg] text-[145px] opacity-60 md:right-[7%] md:-top-11 md:text-[245px]"
      >
        🧇
      </span>
      <div>
        <span className="rounded-full bg-wagle-taupe px-4 py-2 text-sm font-bold text-white">
          {tag}
        </span>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-[#775528] md:text-6xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-wagle-muted md:text-lg">{subtitle}</p>
      </div>
    </section>
  )
}

function HomePage() {
  return (
    <>
      <section className="my-8 flex min-h-[390px] items-start md:mb-0 md:mt-[68px] md:min-h-[450px]">
        <div className="max-w-[870px]">
          <span className="rounded-full border border-[#ffaf4d] bg-[#ffe6b9] px-4 py-2 text-sm font-bold">
            GSM 축제 모아보기
          </span>
          <h1 className="mt-7 font-display text-[76px] font-semibold leading-[.9] text-wagle-brown md:text-[110px]">
            GSM<span className="block text-wagle-gold">Festival</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#5e4029] md:text-[27px]">
            와글와글한 소마고 축제에 오신걸 환영합니다.
            <br />
            다가올 행사를 확인하고 다양한 공연과 부스를 즐겨보세요!
          </p>
        </div>
      </section>
      <div className="inline-flex items-center gap-3 rounded-full bg-wagle-brown px-6 py-4 text-lg font-bold text-white md:text-[21px]">
        다가오는 대표 행사 <span>◷</span>
      </div>
      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <EventCard
          icon="🎈"
          title="동백제 D - 3"
          date="11/13"
          place="각 반 및 금봉관 2층 강당"
          href="#dongbaek"
          link="축제 보러가기"
        />
        <EventCard
          icon="💡"
          title="아이디어 페스티벌 D - 24"
          date="12/29 ~ 12/30"
          place="금봉관 2층 강당"
          href="#ape"
          link="팀 둘러보기"
        />
      </section>
    </>
  )
}

function EventCard({
  icon,
  title,
  date,
  place,
  href,
  link,
}: {
  icon: string
  title: string
  date: string
  place: string
  href: string
  link: string
}) {
  return (
    <article className="flex min-h-[170px] items-center gap-4 rounded-2xl bg-white p-5 shadow-card md:gap-6 md:p-7">
      <div className="grid size-14 shrink-0 place-items-center rounded-full bg-[#fff5e3] text-3xl md:size-[76px] md:text-[43px]">
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-bold md:text-[27px]">{title}</h2>
        <p className="mt-2 text-sm text-[#84705b]">일시: {date}</p>
        <p className="mt-1 text-sm text-[#84705b]">장소: {place}</p>
        <a href={href} className="mt-2 inline-block text-sm font-bold text-wagle-brown">
          {link} →
        </a>
      </div>
    </article>
  )
}

function FestivalPage({
  title,
  subtitle,
  tag,
  list,
  query,
  onQueryChange,
}: {
  title: string
  subtitle: string
  tag: string
  list: string[][]
  query: string
  onQueryChange: (value: string) => void
}) {
  return (
    <>
      <Hero title={title} subtitle={subtitle} tag={tag} />
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold">{title === 'Idea Festival' ? '참가 팀' : '팀 목록'}</h2>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className="w-full rounded-full border border-[#e5d8ca] bg-white px-5 py-3 outline-none focus:border-wagle-taupe sm:max-w-[300px]"
          placeholder="팀 이름 검색"
          aria-label="팀 이름 검색"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map(([name, desc]) => (
          <article
            key={name}
            className="flex min-h-[86px] items-center gap-4 rounded-2xl bg-white p-4 shadow-card"
          >
            <div className="grid size-[46px] shrink-0 place-items-center rounded-full bg-wagle-brown-dark text-sm font-extrabold text-white">
              {name.slice(0, 2)}
            </div>
            <div>
              <strong className="block text-[17px]">{name}</strong>
              <span className="mt-1 block text-sm text-wagle-muted">{desc}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function PerformanceSidebar({ page }: { page: 'performances' | 'performance-register' }) {
  return (
    <aside className="fixed bottom-0 left-0 top-[116px] hidden w-[307px] border-r border-wagle-line bg-wagle-paper px-7 pt-24 text-sm font-semibold lg:block">
      <p className="mb-8 text-base">☷ 카테고리</p>
      <p>⌖ 부스 보기</p>
      <p className="ml-8 mt-2 text-wagle-muted">
        포스터 보러가기
        <br />
        1학년
        <br />
        2학년
        <br />
        3학년
      </p>
      <p className="mt-14">♧ 공연</p>
      <a
        href="#performances"
        className={`mt-3 block rounded-full px-4 py-2 ${page === 'performances' ? 'bg-wagle-taupe text-white' : ''}`}
      >
        공연 정보
      </a>
      <a
        href="#performance-register"
        className={`block px-4 py-2 ${page === 'performance-register' ? 'rounded-full bg-wagle-taupe text-white' : ''}`}
      >
        공연 신청하기
      </a>
      <p className="mt-14">♧ 이벤트 부스</p>
      <p className="mt-14">ⓘ 안내</p>
      <p className="mt-14">▣ 실시간 채팅</p>
    </aside>
  )
}

function PerformanceBanner({ title }: { title: string }) {
  return (
    <section className="relative my-[66px] flex h-[220px] items-center overflow-hidden rounded-[20px] bg-wagle-cream px-[86px]">
      <div className="relative z-10">
        <span className="rounded-[20px] bg-wagle-taupe px-3 py-2 text-sm font-bold text-white">
          소마고 축제
        </span>
        <h1 className="mt-4 text-5xl font-extrabold text-wagle-brown">{title}</h1>
        <p className="mt-1 text-xl text-wagle-muted">GSM 축제 - 학교 축제</p>
      </div>
      <span className="absolute right-10 text-[180px] opacity-30">🧇</span>
    </section>
  )
}

function PerformanceInfo() {
  return (
    <>
      <PerformanceBanner title="공연정보" />
      <section className="rounded-[20px] bg-white p-8 shadow-card">
        <div className="mb-8 rounded-full bg-[#efe8e0] py-3 text-center text-2xl font-bold">
          오늘의 공연 🎤
        </div>
        <div className="grid md:grid-cols-[180px_1fr] md:gap-12">
          <div className="space-y-5 border-r border-wagle-brown pr-8">
            <span className="block rounded-full bg-wagle-butter px-4 py-2 text-center">보컬</span>
            <span className="block rounded-full bg-wagle-butter px-4 py-2 text-center">댄스</span>
            <span className="block rounded-full bg-wagle-butter px-4 py-2 text-center">밴드</span>
          </div>
          <div className="space-y-7 text-2xl text-wagle-clay">
            <p>• 가영이와 아이들</p>
            <p>• 오엠지졸</p>
            <p>• 무지개같은 아이들</p>
          </div>
        </div>
      </section>
      <div className="mt-10 rounded-[20px] border-2 border-wagle-brown bg-wagle-cream p-5">
        <b>공연 관람 안내</b>
        <p className="mt-2 text-sm text-wagle-muted">
          질서를 지키며 입장 부탁드리고, 좌석은 선착순으로 운영됩니다.
        </p>
      </div>
    </>
  )
}

function PerformanceRegister() {
  const fields = ['팀 이름', '대표자', '연락처', '공연 유형', '희망 시간', '공연 인원']
  return (
    <>
      <PerformanceBanner title="공연 신청하기" />
      <p className="mb-3 text-3xl font-extrabold">신청서 작성</p>
      <p className="mb-5 text-sm text-wagle-muted">팀 정보와 필요장비를 작성해주세요</p>
      <div className="grid gap-6 lg:grid-cols-[650px_332px]">
        <form
          className="grid grid-cols-2 gap-5 rounded-[20px] bg-white p-10 shadow-card"
          onSubmit={(e) => e.preventDefault()}
        >
          {fields.map((field) => (
            <label key={field} className="text-sm font-bold">
              {field}
              <input
                className="mt-2 w-full rounded-xl bg-[#fff8ee] px-4 py-4 font-normal"
                required
              />
            </label>
          ))}
          <label className="col-span-2 text-sm font-bold">
            상세 내용
            <textarea
              rows={2}
              className="mt-2 w-full rounded-xl bg-[#fff8ee] px-4 py-3 font-normal"
            />
          </label>
          <div className="col-span-2 flex justify-center gap-3">
            <button type="button" className="rounded-full bg-[#efe8e0] px-8 py-2">
              임시저장
            </button>
            <button className="rounded-full bg-wagle-brown px-8 py-2 text-white">신청하기</button>
          </div>
        </form>
        <aside className="rounded-[20px] bg-white p-8 shadow-card">
          <h2 className="text-2xl font-bold">신청 안내</h2>
          <ol className="mt-8 space-y-6 text-sm text-wagle-muted">
            <li>① 공연 신청 정보를 입력해주세요.</li>
            <li>② 담당자가 신청 내용을 확인합니다.</li>
            <li>③ 승인 결과를 안내해드립니다.</li>
            <li>④ 신청 완료 후 수정할 수 있습니다.</li>
          </ol>
        </aside>
      </div>
    </>
  )
}

function DongbaekPage({
  view,
  grade,
  selectedBooth,
  onSelectBooth,
  onViewChange,
  application,
  onSubmit,
  onCancel,
}: {
  view: BoothView
  grade: 'all' | '1' | '2' | '3'
  selectedBooth: string | null
  onSelectBooth: (tag: string) => void
  onViewChange: (view: BoothView) => void
  application: Application | null
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}) {
  return (
    <>
      <section className="relative my-7 flex h-[190px] items-center overflow-hidden rounded-[18px] bg-wagle-cream px-9 md:my-7 md:h-[220px] md:px-[86px]">
        <div className="relative z-10">
          <span className="rounded-full bg-wagle-taupe px-3 py-1 text-[11px] font-bold text-white">
            소마고 축제
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-wagle-brown md:text-[64px] md:leading-none">
            동백제
          </h1>
          <p className="mt-2 text-sm font-medium text-wagle-muted md:text-2xl">
            GSM 축제 - 학교 축제
          </p>
        </div>
        <span
          aria-hidden="true"
          className="absolute -right-5 -top-3 rotate-[-18deg] text-[170px] opacity-35"
        >
          🧇
        </span>
      </section>
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ['booths', '부스 보기'],
            ['register', '부스 등록'],
            ['confirm', '신청 확인'],
          ] as [BoothView, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`rounded-full px-5 py-3 text-sm font-semibold ${view === id ? 'bg-wagle-brown text-white' : 'bg-[#efe7dc] text-wagle-brown'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === 'booths' && !selectedBooth && (
        <div className="grid gap-6 md:grid-cols-2">
          {booths
            .filter(([tag]) => grade === 'all' || tag.startsWith(`${grade}-`))
            .map(([tag, name, desc]) => (
              <article
                key={name}
                onClick={() => onSelectBooth(tag)}
                className="min-h-[132px] cursor-pointer rounded-xl border border-[#eee7df] bg-white px-5 py-4 shadow-[2px_3px_0_#d8d2ca] transition hover:-translate-y-1 md:min-h-[210px] md:rounded-[20px] md:px-8 md:py-8"
              >
                <span className="inline-flex h-[27px] min-w-[104px] items-center justify-center rounded-full bg-wagle-brown-dark px-4 py-1 text-xs font-bold text-white">
                  {tag}
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-[#1f1a15] md:text-[32px]">
                  {name}
                </h2>
                <p className="mt-2 text-sm font-medium text-wagle-muted md:text-2xl">{desc}</p>
              </article>
            ))}
          {booths.filter(([tag]) => grade === 'all' || tag.startsWith(`${grade}-`)).length ===
            0 && (
            <p className="col-span-full rounded-2xl bg-white p-10 text-center text-lg text-wagle-muted">
              부스가 등록되어 있지 않아요
            </p>
          )}
        </div>
      )}
      {view === 'booths' &&
        selectedBooth &&
        (() => {
          const booth = booths.find(([tag]) => tag === selectedBooth)
          return booth ? (
            <section className="rounded-[20px] bg-white p-8 shadow-[2px_3px_0_#d8d2ca] md:p-12">
              <button
                onClick={() => onSelectBooth('')}
                className="mb-5 block rounded-full border border-wagle-taupe px-5 py-2 text-sm font-semibold text-wagle-brown transition hover:bg-wagle-cream"
              >
                ← 부스 목록으로
              </button>
              <span className="inline-flex h-[27px] min-w-[104px] items-center justify-center rounded-full bg-wagle-brown-dark px-4 text-xs font-bold text-white">
                {booth[0].split('-')[1]}반
              </span>
              <h1 className="mt-5 text-4xl font-extrabold text-[#1f1a15] md:text-5xl">
                {booth[1]}
              </h1>
              <p className="mt-4 text-xl text-wagle-muted">{booth[2]}</p>
              <div className="mt-10 grid gap-4 rounded-2xl bg-wagle-cream p-6 text-wagle-brown md:grid-cols-2">
                <p>
                  <strong>부스 위치</strong>
                  <br />
                  동백제 행사장
                </p>
                <p>
                  <strong>운영 학년</strong>
                  <br />
                  {booth[0].split('-')[0]}학년
                </p>
              </div>
            </section>
          ) : null
        })()}
      {view === 'register' && <BoothForm onSubmit={onSubmit} />}
      {view === 'performances' && (
        <section className="rounded-3xl bg-white p-8 shadow-card">
          <h1 className="text-3xl font-extrabold">공연 정보</h1>
          <p className="mt-4 text-wagle-muted">동백제 공연 일정과 참가 팀을 확인할 수 있습니다.</p>
        </section>
      )}
      {view === 'performance-register' && (
        <section className="rounded-3xl bg-white p-8 shadow-card">
          <h1 className="text-3xl font-extrabold">공연 신청하기</h1>
          <p className="mt-4 text-wagle-muted">공연 신청 페이지를 준비 중입니다.</p>
        </section>
      )}
      {view === 'confirm' && (
        <ApplicationConfirmation
          application={application}
          onEdit={() => onViewChange('register')}
          onCancel={onCancel}
        />
      )}
    </>
  )
}

function Field({
  label,
  name,
  placeholder,
  required = true,
  full = false,
  type = 'text',
}: {
  label: string
  name: string
  placeholder?: string
  required?: boolean
  full?: boolean
  type?: string
}) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label htmlFor={name} className="mb-2 block text-sm font-bold text-[#6e4a2e]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl bg-[#fff8ee] px-4 py-4 text-[15px] text-[#49351f] outline-none focus:ring-2 focus:ring-wagle-taupe/40"
      />
    </div>
  )
}

function BoothForm({ onSubmit }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <form onSubmit={onSubmit} className="rounded-2xl bg-white p-6 shadow-card md:p-[30px]">
        <h2 className="text-2xl font-bold">부스 등록 신청</h2>
        <p className="mb-6 mt-2 text-wagle-muted">동백제에서 운영할 부스 정보를 입력해주세요.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="팀 이름" name="team" placeholder="예: GSM 밴드부" />
          <Field label="부스 이름" name="boothName" placeholder="예: 쿠키 만들기" />
          <div>
            <label htmlFor="category" className="mb-2 block text-sm font-bold text-[#6e4a2e]">
              분류
            </label>
            <select
              id="category"
              name="category"
              className="w-full rounded-xl bg-[#fff8ee] px-4 py-4 text-[15px]"
            >
              <option>먹거리</option>
              <option>체험</option>
              <option>이벤트</option>
              <option>전시</option>
            </select>
          </div>
          <Field label="희망 장소" name="location" placeholder="예: 1학년 1반" />
          <div className="sm:col-span-2">
            <label htmlFor="description" className="mb-2 block text-sm font-bold text-[#6e4a2e]">
              부스 설명
            </label>
            <textarea
              id="description"
              name="description"
              required
              placeholder="부스에서 진행할 활동을 소개해주세요."
              className="min-h-[105px] w-full resize-y rounded-xl bg-[#fff8ee] px-4 py-4 text-[15px] outline-none focus:ring-2 focus:ring-wagle-taupe/40"
            />
          </div>
          <Field label="담당자" name="contact" placeholder="이름" />
          <Field label="연락처" name="phone" placeholder="010-0000-0000" type="tel" />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
          >
            신청서 제출
          </button>
          <button
            type="reset"
            className="rounded-full bg-[#f2e9df] px-6 py-3 font-semibold text-wagle-brown"
          >
            다시 작성
          </button>
        </div>
      </form>
      <aside className="rounded-2xl bg-wagle-cream p-6">
        <h3 className="text-lg font-bold">신청 안내</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-[#7d684f]">
          <li>부스 정보를 정확하게 작성해주세요.</li>
          <li>신청 후 확인 탭에서 제출 내역을 볼 수 있어요.</li>
          <li>세부 위치와 운영 시간은 추후 안내됩니다.</li>
        </ul>
      </aside>
    </div>
  )
}

function ApplicationConfirmation({
  application,
  onEdit,
  onCancel,
}: {
  application: Application | null
  onEdit: () => void
  onCancel: () => void
}) {
  if (!application)
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-wagle-muted shadow-card">
        아직 제출한 부스 신청이 없습니다.
        <div>
          <button
            onClick={onEdit}
            className="mt-5 rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
          >
            부스 등록하기
          </button>
        </div>
      </div>
    )
  const details: [string, string][] = [
    ['팀 이름', application.team],
    ['부스 이름', application.boothName],
    ['분류', application.category],
    ['희망 장소', application.location],
    ['담당자', application.contact],
  ]
  return (
    <section className="mx-auto max-w-[680px] rounded-2xl bg-white p-6 text-center shadow-card md:p-9">
      <div className="mx-auto mb-5 grid size-[74px] place-items-center rounded-full bg-[#e9f4e7] text-4xl text-[#3b7c40]">
        ✓
      </div>
      <h2 className="text-2xl font-bold md:text-3xl">부스 신청이 접수되었어요</h2>
      <p className="mt-3 leading-relaxed text-wagle-muted">
        작성하신 내용을 확인해주세요.
        <br />
        신청 내용은 이 브라우저에 저장되어 있습니다.
      </p>
      <div className="my-6 rounded-2xl bg-[#fff8ee] px-5 text-left">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 border-b border-[#ecdfd1] py-3 last:border-0"
          >
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={onEdit}
          className="rounded-full bg-[#f2e9df] px-6 py-3 font-semibold text-wagle-brown"
        >
          내용 수정
        </button>
        <button
          onClick={onCancel}
          className="rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
        >
          신청 취소
        </button>
      </div>
    </section>
  )
}

function MyPage({
  application,
  onShowApplication,
  saved,
  onSave,
}: {
  application: Application | null
  onShowApplication: () => void
  saved: boolean
  onSave: () => void
}) {
  return (
    <>
      <Hero title="마이페이지" subtitle="내 정보와 축제 신청 내역을 확인하세요" tag="MY PAGE" />
      <section className="rounded-2xl bg-white p-6 shadow-card md:p-8">
        <div className="mb-6 flex items-center gap-5">
          <div className="grid size-[78px] place-items-center rounded-full bg-[#f0e3d2] text-4xl">
            🙂
          </div>
          <div>
            <h2 className="text-2xl font-bold">와글 사용자</h2>
            <p className="mt-1 text-wagle-muted">로그인 후 프로필을 관리할 수 있어요.</p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="이름" name="profile-name" placeholder="와글 사용자" required={false} />
          <Field
            label="이메일"
            name="profile-email"
            placeholder="이메일을 입력하세요"
            type="email"
            required={false}
          />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={onSave}
            className="rounded-full bg-wagle-brown px-6 py-3 font-semibold text-white"
          >
            {saved ? '저장 완료' : '정보 저장'}
          </button>
          <button
            onClick={onShowApplication}
            className="rounded-full bg-[#f2e9df] px-6 py-3 font-semibold text-wagle-brown"
          >
            내 신청 확인
          </button>
        </div>
      </section>
      <h2 className="mb-5 mt-9 text-2xl font-bold">내 축제 신청</h2>
      {application ? (
        <article className="flex items-center gap-5 rounded-2xl bg-white p-6 shadow-card">
          <div className="grid size-[64px] place-items-center rounded-full bg-[#fff5e3] text-3xl">
            🎪
          </div>
          <div>
            <h3 className="text-xl font-bold">{application.boothName}</h3>
            <p className="mt-1 text-wagle-muted">{application.team} · 동백제 부스</p>
            <p className="mt-1 text-sm">신청 상태: 접수 완료</p>
          </div>
        </article>
      ) : (
        <div className="rounded-2xl bg-white p-8 text-center text-wagle-muted">
          아직 신청 내역이 없어요.
        </div>
      )}
    </>
  )
}

export default MainPage

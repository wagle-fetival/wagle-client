import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

import BottomNav from '../components/BottomNav'
import Header from '../components/Header'
import { MenuGroup, MenuLink, SidebarFrame } from '../components/SidebarMenu'
import Hero from '../components/Hero'
import BoothSection from '../components/BoothSection'
import PerformanceSection from '../components/PerformanceSection'
import { ChatRoom } from './SportsChatPage'
import { createBooth, getBooths } from '../apis/booth'
import { createPerformance } from '../apis/performance'
import { findFestival } from '../apis/festival'
import { getMe } from '../apis/user'
import { getCategories } from '../apis/category'
import { getLocations } from '../apis/location'
import { useFestivals } from '../hooks/useFestivals'
import type { UpcomingFestival } from '../types/festival'
import type { Page } from '../types/page'
import {
  formatFestivalDate,
  getDdayLabel,
  getFestivalStatus,
  getTodayInKorea,
} from '../utils/festivalDate'
// 축제 일정 목록 (동백제 축제 홈 위쪽과 같이 씀)
import { applyServerDates, sortFestivals, UPCOMING_FESTIVALS } from '../utils/festivals'
import BoothLocationPicker from '../components/BoothLocationPicker'
import type { LocationItem } from '../types/location'

// 동백제 화면의 탭 (부스 목록은 /dongbaek 페이지로 옮겨짐)
type BoothView = 'register' | 'confirm'
type DevFestView =
  | 'home'
  | 'teams'
  | 'booths'
  | 'booth-register'
  | 'performances'
  | 'performance-register'
  | 'chat'
  | 'hall'
type Application = {
  team: string
  boothName: string
  category: string
  location: string
  description: string
  contact: string
  phone: string
}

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

function pageFromHash(): Page {
  const key = window.location.hash.replace('#', '').split('/')[0] as Page
  return ['home', 'devfest', 'ape', 'dongbaek', 'mypage', 'sports'].includes(key) ? key : 'home'
}

function devFestViewFromHash(): DevFestView {
  const view = window.location.hash.replace('#devfest/', '') as DevFestView
  return [
    'teams',
    'booths',
    'booth-register',
    'performances',
    'performance-register',
    'chat',
    'hall',
  ].includes(view)
    ? view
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
  const location = useLocation()
  const [page, setPage] = useState<Page>(pageFromHash)
  const [devFestView, setDevFestView] = useState<DevFestView>(devFestViewFromHash)
  const [boothView, setBoothView] = useState<BoothView>('register')
  const [application, setApplication] = useState<Application | null>(readApplication)
  const [query, setQuery] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)

  useEffect(() => {
    const sync = () => {
      setPage(pageFromHash())
      setDevFestView(devFestViewFromHash())
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [location])

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = Object.fromEntries(form.entries()) as Application
    try {
      const [festival, me, categories, locations] = await Promise.all([
        findFestival('동백제'),
        getMe(),
        getCategories(),
        getLocations(),
      ])
      if (!festival || !categories[0] || !locations[0])
        throw new Error('축제 정보를 찾을 수 없어요.')
      await createBooth({
        festivalId: festival.id,
        userId: me.userId,
        categoryId: categories[0].id,
        locationId: locations[0].id,
        name: value.boothName,
        description: value.description,
      })
      localStorage.setItem('wagle_booth_application', JSON.stringify(value))
      setApplication(value)
      setBoothView('confirm')
    } catch (caught) {
      console.error(caught)
      window.alert(caught instanceof Error ? caught.message : '부스 신청에 실패했어요.')
    }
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
    // 홈·Idea Festival·DevFest는 새 시안(흰 배경, 진한 글자), 나머지 화면은 기존 디자인
    <div
      className={`min-h-screen ${page === 'home' || page === 'ape' || page === 'devfest' ? 'bg-white text-wg-text' : 'bg-wagle-paper text-wagle-brown'}`}
    >
      <Header active={page} />

      {page === 'home' ? (
        <HomePage />
      ) : (
        <div className="flex flex-col lg:flex-row">
          {page === 'devfest' && <DevFestSidebar active={devFestView} />}
          <main className="mx-auto w-full max-w-[1440px] px-[5%] pb-28 md:px-[6.45%]">
            {page === 'devfest' ? (
              <DevFestPage view={devFestView} teams={filteredTeams} />
            ) : page === 'ape' ? (
              <FestivalPage
                variant="ape"
                title="Idea Festival"
                tag="Idea Festival"
                subtitle="아이디어를 나누고 새로운 팀을 만나보세요"
                list={filteredTeams}
                totalCount={activeTeams.length}
                query={query}
                onQueryChange={setQuery}
              />
            ) : null}
            {page === 'dongbaek' && (
              <DongbaekPage
                view={boothView}
                onViewChange={setBoothView}
                application={application}
                onSubmit={submitApplication}
                onCancel={cancelApplication}
              />
            )}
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
          </main>
        </div>
      )}

      <BottomNav active={page} />
    </div>
  )
}

function DevFestSidebar({ active }: { active: DevFestView }) {
  const link = (view: DevFestView) => `/#devfest${view === 'home' ? '' : `/${view}`}`
  return (
    <SidebarFrame label="DevFest 메뉴">
      <MenuGroup title="DevFest">
        <MenuLink to={link('home')} label="축제 홈" isActive={active === 'home'} />
        <MenuLink to={link('teams')} label="참가 팀" isActive={active === 'teams'} />
      </MenuGroup>
      <MenuGroup title="부스">
        <MenuLink to={link('booths')} label="부스 보기" isActive={active === 'booths'} />
        <MenuLink
          to={link('booth-register')}
          label="부스 등록"
          isActive={active === 'booth-register'}
        />
      </MenuGroup>
      <MenuGroup title="공연">
        <MenuLink
          to={link('performances')}
          label="공연 순서"
          isActive={active === 'performances'}
        />
        <MenuLink
          to={link('performance-register')}
          label="공연 등록"
          isActive={active === 'performance-register'}
        />
      </MenuGroup>
      <MenuGroup title="소통과 기록">
        <MenuLink to={link('chat')} label="응원 톡" isActive={active === 'chat'} />
        <MenuLink to={link('hall')} label="명예의 전당" isActive={active === 'hall'} />
      </MenuGroup>
    </SidebarFrame>
  )
}

function DevFestPage({ view, teams }: { view: DevFestView; teams: string[][] }) {
  if (view === 'teams')
    return (
      <DevFestPanel title="참가 팀">
        <TeamCards teams={teams} />
      </DevFestPanel>
    )
  if (view === 'booths')
    return (
      <DevFestPanel title="부스 보기">
        <BoothSection festivalName="DevFest" grade={null} />
      </DevFestPanel>
    )
  if (view === 'performances')
    return (
      <DevFestPanel title="공연 순서">
        <PerformanceSection festivalName="DevFest" />
      </DevFestPanel>
    )
  if (view === 'booth-register')
    return (
      <DevFestPanel title="부스 등록">
        <DevFestBoothForm />
      </DevFestPanel>
    )
  if (view === 'performance-register')
    return (
      <DevFestPanel title="공연 등록">
        <DevFestPerformanceForm />
      </DevFestPanel>
    )
  if (view === 'chat')
    return (
      <DevFestPanel title="응원 톡">
        <ChatRoom festivalName="DevFest" />
      </DevFestPanel>
    )
  if (view === 'hall')
    return (
      <DevFestPanel title="명예의 전당">
        <HallOfFamePanel />
      </DevFestPanel>
    )
  return (
    <FestivalPage
      variant="devfest"
      title="DevFest"
      tag="소마고 축제"
      subtitle="학생들의 프로젝트와 팀을 만나보세요"
      list={teams}
      totalCount={teams.length}
      query=""
      onQueryChange={() => undefined}
    />
  )
}

function DevFestPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-12">
      <h1 className="mb-8 text-3xl font-bold text-wg-primary">{title}</h1>
      {children}
    </section>
  )
}

function DevFestBoothForm() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [locations, setLocations] = useState<LocationItem[]>([])
  const [selectedLocationId, setSelectedLocationId] = useState('')
  const [occupiedNames, setOccupiedNames] = useState<Set<string>>(new Set())
  useEffect(() => {
    Promise.all([findFestival('DevFest'), getLocations()])
      .then(async ([festival, nextLocations]) => {
        setLocations(nextLocations)
        setSelectedLocationId(String(nextLocations[0]?.id ?? ''))
        if (festival) {
          const booths = await getBooths(festival.id, null)
          setOccupiedNames(
            new Set(booths.map((booth) => booth.locationName).filter(Boolean) as string[]),
          )
        }
      })
      .catch(() => setMessage('자리 정보를 불러오지 못했어요.'))
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setBusy(true)
    setMessage('')
    try {
      const form = new FormData(formElement)
      const [festival, me, categories] = await Promise.all([
        findFestival('DevFest'),
        getMe(),
        getCategories(),
      ])
      if (!festival || !categories[0] || !selectedLocationId)
        throw new Error('DevFest, 부스 분류 또는 위치 정보가 없습니다.')
      await createBooth({
        festivalId: festival.id,
        userId: me.userId,
        categoryId: categories[0].id,
        locationId: Number(selectedLocationId),
        name: String(form.get('name')),
        description: String(form.get('description')),
      })
      setMessage('등록됐어요. 부스 보기에서 확인할 수 있습니다.')
      formElement.reset()
      window.setTimeout(() => {
        window.location.hash = '#devfest/booths'
      }, 700)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '등록에 실패했어요.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      onSubmit={submit}
      className="rounded-xl border border-wg-border bg-white p-6 shadow-card md:p-8"
    >
      <span className="text-xs font-bold tracking-[0.16em] text-wg-accent">BOOTH INFO</span>
      <h2 className="mt-2 text-xl font-bold text-wg-primary">신청서 작성</h2>
      <div className="mt-6 grid gap-5">
        <Field label="부스 이름" name="name" placeholder="예: 미니 게임존" />
        <div>
          <label
            className="mb-2 block text-sm font-bold text-wg-primary"
            htmlFor="devfest-booth-description"
          >
            부스 소개
          </label>
          <textarea
            id="devfest-booth-description"
            name="description"
            required
            className="min-h-32 w-full rounded-xl border border-wg-border px-4 py-3"
            placeholder="부스에서 진행할 활동을 소개해주세요."
          />
        </div>
        <BoothLocationPicker
          locations={locations}
          selectedId={selectedLocationId}
          occupiedNames={occupiedNames}
          onChange={setSelectedLocationId}
        />
      </div>
      <button
        disabled={busy}
        className="mt-6 rounded-wg-btn bg-wg-primary px-6 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? '등록 중...' : '등록 신청하기'}
      </button>
      {message && <p className="mt-4 text-sm text-wg-primary">{message}</p>}
    </form>
  )
}

function DevFestPerformanceForm() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setBusy(true)
    setMessage('')
    try {
      const form = new FormData(formElement)
      const [festival, me] = await Promise.all([findFestival('DevFest'), getMe()])
      if (!festival) throw new Error('DevFest 축제를 찾을 수 없습니다.')
      await createPerformance({
        festivalId: festival.id,
        userId: me.userId,
        performer: String(form.get('performer')),
        genre: String(form.get('genre') || ''),
        description: String(form.get('description')),
        password: String(form.get('password')),
      })
      setMessage('등록됐어요. 공연 순서에서 확인할 수 있습니다.')
      formElement.reset()
      window.setTimeout(() => {
        window.location.hash = '#devfest/performances'
      }, 700)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '등록에 실패했어요.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      onSubmit={submit}
      className="rounded-xl border border-wg-border bg-white p-6 shadow-card md:p-8"
    >
      <span className="text-xs font-bold tracking-[0.16em] text-wg-accent">STAGE APPLICATION</span>
      <h2 className="mt-2 text-xl font-bold text-wg-primary">신청서 작성</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="공연 팀 이름" name="performer" placeholder="예: GSMSV 밴드" />
        <Field label="장르" name="genre" placeholder="예: 밴드, 댄스" required={false} />
        <div className="sm:col-span-2">
          <label
            className="mb-2 block text-sm font-bold text-wg-primary"
            htmlFor="devfest-performance-description"
          >
            공연 소개
          </label>
          <textarea
            id="devfest-performance-description"
            name="description"
            required
            className="min-h-32 w-full rounded-xl border border-wg-border px-4 py-3"
            placeholder="공연을 소개해주세요."
          />
        </div>
        <Field label="수정용 비밀번호" name="password" type="password" />
      </div>
      <button
        disabled={busy}
        className="mt-6 rounded-wg-btn bg-wg-primary px-6 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? '등록 중...' : '등록 신청하기'}
      </button>
      {message && <p className="mt-4 text-sm text-wg-primary">{message}</p>}
    </form>
  )
}

function HallOfFamePanel() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-xl border border-wg-border bg-wg-tint p-6 md:col-span-3">
        <p className="text-sm font-semibold text-wg-accent">DEVFEST RECORD</p>
        <h2 className="mt-2 text-2xl font-bold text-wg-primary">오늘의 주인공을 만나보세요</h2>
        <p className="mt-2 text-wg-sub">축제에서 기억에 남는 팀과 작품을 소개합니다.</p>
      </div>
      {['대상', '최우수상', '인기상'].map((award) => (
        <article key={award} className="rounded-xl border border-wg-border bg-white p-6">
          <span className="text-sm font-bold text-wg-accent">{award}</span>
          <h3 className="mt-5 text-xl font-bold text-wg-primary">아직 기록이 없어요</h3>
          <p className="mt-2 text-sm text-wg-sub">수상 팀이 정해지면 이곳에 표시됩니다.</p>
        </article>
      ))}
    </div>
  )
}

function TeamCards({ teams }: { teams: string[][] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {teams.map(([name, detail]) => (
        <div key={name} className="rounded-2xl border border-wg-line p-6">
          <h2 className="text-xl font-bold">{name}</h2>
          <p className="mt-2 text-wg-sub">{detail}</p>
        </div>
      ))}
    </div>
  )
}

// 홈 화면 (시안 Main.html): 소개 + 다가오는 축제 카드 4장
function HomePage() {
  const { state } = useFestivals()
  const today = getTodayInKorea()

  // 서버 요청이 실패하면 코드에 적힌 날짜로 보여줌
  const festivals = sortFestivals(
    state.status === 'success' ? applyServerDates(state.festivals) : UPCOMING_FESTIVALS,
    today,
  )
  // 정렬했으므로 처음 찾은 것이 진행 중이거나 가장 가까운 축제
  const mainFestival = festivals.find(({ startDate, endDate }) =>
    ['ongoing', 'upcoming'].includes(getFestivalStatus(startDate, endDate, today)),
  )

  return (
    // 최대 폭 1156px, 위 61px / 아래 82px 여백 (휴대폰은 아래 메뉴에 가리지 않게 아래 여백을 더 줌)
    <main className="mx-auto flex max-w-289 flex-col gap-15.25 px-6.75 pt-15.25 pb-28 text-sm break-keep lg:pb-20.5">
      {/* 소개 */}
      <section className="flex flex-col items-start gap-4.75">
        <span className="inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold whitespace-nowrap text-wg-primary">
          GSM 축제 모아보기
        </span>
        {/* 시안은 그림 제목인데 그림 파일이 없어서 시안 글꼴(Fredoka)로 씀 */}
        <h1 className="font-wg-display text-[56px] leading-[0.95] font-bold text-wg-primary md:text-[80px]">
          GSM
          <br />
          Festival
        </h1>
        <p className="text-base leading-[1.7] text-wg-sub">
          소마고 축제의 일정, 부스, 공연을 한곳에서 확인하고
          <br />
          응원 톡으로 함께 즐겨보세요.
        </p>
        <div className="flex flex-wrap gap-2">
          {/* 갈색 꽉 찬 버튼: 진행 중이거나 가장 가까운 축제로 이동 */}
          {state.status === 'loading' ? (
            // 불러오는 동안 버튼 자리만 잡아 둠 (다른 축제 이름이 잠깐 보이지 않게)
            <span aria-hidden="true" className="min-h-11 w-36 rounded-wg-btn bg-wg-tint" />
          ) : mainFestival?.href ? (
            <FestivalLink
              href={mainFestival.href}
              className="inline-flex min-h-11 items-center justify-center rounded-wg-btn bg-wg-primary px-5.5 font-semibold whitespace-nowrap text-white"
            >
              {mainFestival.name} 보러가기
            </FestivalLink>
          ) : (
            <p className="flex min-h-11 items-center pr-2 font-semibold text-wg-sub">
              다가오는 축제가 없어요
            </p>
          )}
          {/* 흰 테두리 버튼 */}
          <Link
            to="/performances"
            className="inline-flex min-h-11 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-5.5 font-semibold whitespace-nowrap text-wg-primary"
          >
            공연 팀 보기
          </Link>
        </div>
      </section>

      {/* 다가오는 축제: 넓은 화면은 2칸, 좁은 화면은 1칸 */}
      <section className="flex flex-col gap-4.25">
        <h2 className="text-[19px] font-bold tracking-[-0.01em] text-wg-primary">다가오는 축제</h2>
        {state.status === 'loading' ? (
          <p className="text-wg-sub">축제 일정을 불러오고 있어요...</p>
        ) : (
          <ul className="grid gap-4.75 md:grid-cols-2">
            {festivals.map((festival) => (
              <li key={festival.name}>
                <FestivalCard festival={festival} today={today} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

type FestivalLinkProps = {
  href: string // 누르면 갈 주소
  className: string
  children: ReactNode
}

// 메인 안의 화면(/#이름)은 hashchange 신호가 필요해서 a 태그, 다른 페이지는 Link
function FestivalLink({ href, className, children }: FestivalLinkProps) {
  if (href.startsWith('/#')) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  )
}

// 축제 카드: 이름 + 한 줄 소개 + 오른쪽 위 상태 배지 + 일시·장소
// 페이지가 있으면 누를 수 있는 링크, 없으면 그냥 상자
function FestivalCard({ festival, today }: { festival: UpcomingFestival; today: string }) {
  const { name, intro, href, startDate, endDate, place } = festival
  const badge = getDdayLabel(startDate, endDate, today) // D-6, 진행 중, 종료, 일정 등록 전
  const isGray = badge === '종료' || badge === '일정 등록 전'

  const content = (
    <>
      <span className="flex items-start justify-between gap-3.5">
        <span className="flex flex-col gap-0.75">
          <strong className="text-xl font-bold tracking-[-0.01em] text-wg-primary">{name}</strong>
          <span className="text-wg-sub">{intro}</span>
        </span>
        {/* 상태 배지: 끝났거나 일정이 없으면 회색 */}
        <span
          className={`inline-flex h-5.75 shrink-0 items-center rounded-wg-badge px-2 text-[13px] font-semibold whitespace-nowrap ${isGray ? 'bg-wg-gray text-wg-sub' : 'bg-wg-tint text-wg-primary'}`}
        >
          {badge}
        </span>
      </span>
      {/* 일시·장소: 이름 칸 29px + 값 */}
      <span className="flex flex-col gap-1.25">
        <span className="flex gap-3">
          <span className="w-7.25 shrink-0 text-wg-sub">일시</span>
          <span className="font-semibold">
            {startDate ? formatFestivalDate(startDate, endDate) : '일정 등록 전'}
          </span>
        </span>
        <span className="flex gap-3">
          <span className="w-7.25 shrink-0 text-wg-sub">장소</span>
          <span className="font-semibold">{place ?? '등록 전'}</span>
        </span>
      </span>
    </>
  )

  // 흰 배경, 테두리, 모서리 12px, 여백 24px 26px
  const cardStyle =
    'flex h-full flex-col gap-4.25 rounded-xl border border-wg-border bg-white px-6.5 py-6 text-wg-text'

  if (!href) return <div className={cardStyle}>{content}</div>

  return (
    // 누를 수 있는 카드: 마우스를 올리면 테두리가 갈색으로
    <FestivalLink href={href} className={`${cardStyle} transition-colors hover:border-wg-primary`}>
      {content}
    </FestivalLink>
  )
}

function FestivalPage({
  variant,
  title,
  subtitle,
  tag,
  list,
  totalCount,
  query,
  onQueryChange,
}: {
  variant: 'devfest' | 'ape'
  title: string
  subtitle: string
  tag: string
  list: string[][]
  totalCount: number
  query: string
  onQueryChange: (value: string) => void
}) {
  const isIdeaFestival = variant === 'ape'
  const isDevFest = variant === 'devfest'
  const heroClass = isIdeaFestival
    ? 'border border-[#ead9b9] bg-[#fff7df] text-wg-primary'
    : isDevFest
      ? 'border border-wg-border bg-white text-wg-text'
      : 'bg-wg-primary text-white'
  const accentClass = isIdeaFestival
    ? 'text-[#a66b2d]'
    : isDevFest
      ? 'text-wg-accent'
      : 'text-wg-gold'
  return (
    <>
      <section
        className={`relative overflow-hidden rounded-xl px-6 py-8 md:px-10 md:py-10 ${heroClass}`}
      >
        <div
          className={`pointer-events-none absolute -right-10 -top-16 size-48 rounded-full blur-2xl ${isIdeaFestival ? 'bg-[#f2c66d]/40' : isDevFest ? 'bg-wg-tint' : 'bg-wg-gold/30'}`}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className={`text-xs font-bold tracking-[0.2em] ${accentClass}`}>{tag}</span>
            <h1
              className={`mt-3 font-wg-display text-4xl font-bold tracking-tight md:text-6xl ${isIdeaFestival || isDevFest ? 'text-wg-primary' : 'text-white'}`}
            >
              {title}
            </h1>
            <p
              className={`mt-3 max-w-lg text-sm leading-7 ${isIdeaFestival || isDevFest ? 'text-wg-sub' : 'text-white/75'}`}
            >
              {subtitle}
            </p>
          </div>
          {isIdeaFestival ? (
            <div className="rounded-2xl border border-[#ead9b9] bg-white/70 px-5 py-4 text-center">
              <span className="text-3xl">💡</span>
              <p className="mt-1 text-xs font-semibold text-wg-sub">아이디어를 현실로</p>
            </div>
          ) : isDevFest ? (
            <div className="grid grid-cols-2 gap-2 text-center text-xs text-wg-sub">
              <div className="rounded-xl border border-wg-border bg-wg-gray px-5 py-3">
                <strong className="block text-2xl text-wg-primary">{totalCount}</strong>
                참가 팀
              </div>
              <div className="rounded-xl border border-wg-border bg-wg-gray px-5 py-3">
                <strong className="block text-2xl text-wg-primary">2026</strong>
                페스티벌
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-center text-xs text-white/70">
              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3">
                <strong className="block text-2xl text-white">{totalCount}</strong>
                참가 팀
              </div>
              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3">
                <strong className="block text-2xl text-white">2026</strong>
                페스티벌
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="mb-5 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`text-sm font-semibold ${accentClass}`}>
            {isIdeaFestival ? 'MEET NEW IDEAS' : 'DISCOVER TEAMS'}
          </p>
          <h2 className="mt-1 text-2xl font-bold">{isIdeaFestival ? '참가 팀' : '팀 목록'}</h2>
        </div>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className="w-full rounded-wg-btn border border-wg-border bg-white px-5 py-3 outline-none focus:border-wg-primary sm:max-w-[300px]"
          placeholder="팀 이름 검색"
          aria-label="팀 이름 검색"
        />
      </div>
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-wg-outline bg-white px-6 py-14 text-center text-wg-muted">
          검색 결과가 없습니다. 다른 팀 이름으로 검색해보세요.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(([name, desc]) => (
            <article
              key={name}
              className={`flex min-h-[112px] items-center gap-4 rounded-xl border bg-white p-5 shadow-card transition-transform hover:-translate-y-0.5 ${isIdeaFestival ? 'border-[#ead9b9]' : 'border-wg-border'}`}
            >
              <div
                className={`grid size-[50px] shrink-0 place-items-center rounded-xl text-sm font-extrabold ${isIdeaFestival ? 'bg-[#f2c66d] text-wg-primary' : 'bg-wg-tint text-wg-primary'}`}
              >
                {name.slice(0, 2)}
              </div>
              <div>
                <strong className="block text-[17px]">{name}</strong>
                <span className="mt-1 block text-sm text-wg-sub">{desc}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function DongbaekPage({
  view,
  onViewChange,
  application,
  onSubmit,
  onCancel,
}: {
  view: BoothView
  onViewChange: (view: BoothView) => void
  application: Application | null
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}) {
  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border border-wg-line bg-wg-tint px-6 py-8 md:px-10 md:py-10">
        <div className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-wg-gold/30 blur-2xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold tracking-[0.18em] text-wg-accent">GSM FESTIVAL</span>
            <h1 className="mt-2 font-wg-display text-4xl font-bold tracking-tight text-wg-primary md:text-5xl">
              동백제
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-wg-sub">
              학교 축제에서 운영할 부스를 등록하고 신청 상태를 한눈에 확인해보세요.
            </p>
          </div>
        </div>
      </section>
      <div className="my-6 flex flex-wrap gap-2" role="tablist" aria-label="동백제 부스 메뉴">
        {(
          [
            ['register', '부스 등록'],
            ['confirm', '신청 확인'],
          ] as [BoothView, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            role="tab"
            aria-selected={view === id}
            className={`rounded-wg-btn border px-5 py-3 text-sm font-semibold transition-colors ${view === id ? 'border-wg-primary bg-wg-primary text-white' : 'border-wg-outline bg-white text-wg-primary hover:bg-wg-tint'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === 'register' && <BoothForm onSubmit={onSubmit} />}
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

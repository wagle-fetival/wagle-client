import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from '../components/Header'
import { MenuGroup, MenuLink, SidebarFrame } from '../components/SidebarMenu'
import { createBooth, getBooths } from '../apis/booth'
import { findFestival } from '../apis/festival'
import { getCategories } from '../apis/category'
import { getLocations } from '../apis/location'
import { getMe } from '../apis/user'
import { useBooths } from '../hooks/useBooths'
import type { Category } from '../types/category'
import type { LocationItem } from '../types/location'
import type { Booth } from '../types/booth'
import BoothLocationPicker from '../components/BoothLocationPicker'

const nav = [
  ['home', '축제 홈'],
  ['teams', '참가 팀'],
  ['booths', '부스 보기'],
  ['booth-form', '부스 등록'],
  ['chat', '응원 톡'],
  ['hall', '명예의 전당'],
]
export default function IdeaFestivalPage() {
  const page = useLocation().pathname.split('/')[2] || 'home'
  const title = nav.find(([key]) => key === page)?.[1] ?? 'Idea Festival'
  const { state: boothState } = useBooths('Idea Festival', null)
  const booths = boothState.status === 'success' ? boothState.booths : []
  return (
    <div className="min-h-screen bg-white text-wg-text">
      <Header active="ape" />
      <div className="flex flex-col lg:flex-row">
        <SidebarFrame label="Idea Festival 메뉴">
          <MenuGroup title="Idea Festival">
            <MenuLink to="/idea/home" label="축제 홈" isActive={page === 'home'} />
            <MenuLink to="/idea/teams" label="참가 팀" isActive={page === 'teams'} />
          </MenuGroup>
          <MenuGroup title="부스">
            <MenuLink to="/idea/booths" label="부스 보기" isActive={page === 'booths'} />
            <MenuLink to="/idea/booth-form" label="부스 등록" isActive={page === 'booth-form'} />
          </MenuGroup>
          <MenuGroup title="소통과 기록">
            <MenuLink to="/idea/chat" label="응원 톡" isActive={page === 'chat'} />
            <MenuLink to="/idea/hall" label="명예의 전당" isActive={page === 'hall'} />
          </MenuGroup>
        </SidebarFrame>
        <main className="mx-auto w-full max-w-[1200px] px-[5%] py-7 pb-28 lg:px-14 lg:py-9.5">
          {page !== 'home' && (
            <div className="mb-7 text-sm text-wg-sub">
              <Link to="/idea/home">Idea Festival</Link> <span className="mx-2">/</span>
              <span className="font-semibold text-wg-primary">{title}</span>
            </div>
          )}
          {page === 'home' && <Home booths={booths} />}
          {page === 'teams' && (
            <Cards
              title="참가 팀"
              desc="Idea Festival에 참가한 팀과 프로젝트를 만나보세요."
              booths={booths}
            />
          )}
          {page === 'booths' && (
            <Cards title="부스" desc="2026년 12월 29일 ~ 30일 · 금봉관 2층 강당" booths={booths} />
          )}
          {page === 'hall' && <Hall />}
          {page === 'booth-form' && <Form />}
          {page === 'chat' && <Chat />}
        </main>
      </div>
    </div>
  )
}
function Home({ booths }: { booths: Booth[] }) {
  return (
    <>
      <section className="flex flex-col gap-8 pt-7 lg:flex-row lg:items-end lg:justify-between lg:pt-9.5">
        <div>
          <div className="flex items-center gap-3">
            <p className="text-sm font-bold text-[#a66b2d]">GSM 축제</p>
            <span className="rounded-lg bg-[#fff1dc] px-3 py-1 text-sm font-bold text-[#a66b2d]">
              D-49
            </span>
          </div>
          <h1 className="mt-4 font-wg-display text-5xl font-bold text-wg-primary">Idea Festival</h1>
          <p className="mt-4 text-lg text-wg-text">아이디어를 나누고 새로운 팀을 만나는 날</p>
          <p className="mt-3 text-base text-wg-sub">2026년 12월 29일 ~ 30일, 금봉관 2층 강당</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/idea/teams"
            className="rounded-lg bg-wg-primary px-6 py-3.5 font-bold text-white"
          >
            참가 팀 보기
          </Link>
          <Link
            to="/idea/booths"
            className="rounded-lg border border-[#e8c9ab] bg-white px-6 py-3.5 font-bold text-wg-primary"
          >
            부스 보기
          </Link>
        </div>
      </section>
      <section className="mt-16">
        <div className="mb-7 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-wg-primary">참가 팀</h2>
          <Link to="/idea/teams" className="font-semibold text-[#a66b2d]">
            전체 보기
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {booths.map((booth) => (
            <Link
              key={booth.boothId}
              to="/idea/teams"
              className="rounded-2xl border border-wg-border bg-white px-7 py-7 transition-colors hover:border-wg-primary"
            >
              <h3 className="text-xl font-bold text-wg-text">{booth.name}</h3>
              <p className="mt-3 text-base text-wg-sub">{booth.categoryName ?? '분류 미지정'}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
function Cards({ title, desc, booths }: { title: string; desc: string; booths: Booth[] }) {
  return (
    <>
      <h1 className="font-wg-display text-4xl font-bold text-wg-primary">{title}</h1>
      <p className="mt-3 text-wg-sub">{desc}</p>
      <input
        className="mt-7 w-full rounded-lg border border-wg-border px-4 py-3"
        placeholder="이름이나 분류 검색"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {booths.length === 0 ? (
          <p className="col-span-full rounded-2xl border border-dashed border-wg-border p-8 text-center text-wg-sub">
            등록된 부스가 없어요.
          </p>
        ) : (
          booths.map((booth) => (
            <article
              key={booth.boothId}
              className="rounded-2xl border border-[#ead9b9] p-5 shadow-card"
            >
              <span className="text-xs font-bold text-wg-accent">
                {booth.categoryName ?? '분류 미지정'} · {booth.locationName ?? '위치 미지정'}
              </span>
              <h2 className="mt-3 text-xl font-bold text-wg-primary">{booth.name}</h2>
              <p className="mt-2 text-sm leading-6 text-wg-sub">{booth.description}</p>
            </article>
          ))
        )}
      </div>
    </>
  )
}
function Hall() {
  return (
    <>
      <h1 className="font-wg-display text-4xl font-bold text-wg-primary">명예의 전당</h1>
      <p className="mt-3 text-wg-sub">Idea Festival을 빛낸 팀과 작품을 기록해요.</p>
      <div className="mt-7 flex gap-2">
        {['전체', '2025', '2024'].map((year) => (
          <button
            key={year}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold ${year === '2025' ? 'border-[#ead9b9] bg-[#fff7df] text-wg-primary' : 'border-wg-border bg-white text-wg-text'}`}
          >
            {year}
          </button>
        ))}
      </div>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <article className="flex flex-col gap-6 rounded-2xl border border-wg-border bg-white p-5 shadow-card md:col-span-2 md:flex-row">
          <div className="grid min-h-56 flex-1 place-items-center rounded-xl bg-[#fff1dc] text-sm text-wg-muted">
            작품 사진
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <span className="text-4xl font-bold text-[#a66b2d]">1</span>
            <p className="mt-2 text-sm font-bold text-wg-primary">대상</p>
            <p className="text-sm text-wg-sub">2025 Idea Festival</p>
            <h2 className="mt-5 text-2xl font-bold text-wg-primary">[작품 이름]</h2>
            <p className="mt-2 font-semibold text-wg-text">xxx팀</p>
            <p className="mt-2 text-sm text-wg-sub">달빛 가게를 꾸려 손님을 유치하는 게임 서비스</p>
          </div>
        </article>
        {['금상', '은상'].map((award, index) => (
          <article
            key={award}
            className="rounded-2xl border border-wg-border bg-white p-5 shadow-card"
          >
            <div className="grid h-40 place-items-center rounded-xl bg-[#fff1dc] text-sm text-wg-muted">
              작품 사진
            </div>
            <div className="mt-5 flex gap-4">
              <span className="text-3xl font-bold text-[#a66b2d]">{index + 2}</span>
              <div>
                <p className="font-bold text-wg-primary">{award}</p>
                <p className="text-sm text-wg-sub">2025 Idea Festival</p>
                <h2 className="mt-4 text-xl font-bold text-wg-primary">[작품 이름]</h2>
                <p className="mt-2 text-sm text-wg-sub">xxx팀</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
function Form() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [locations, setLocations] = useState<LocationItem[]>([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [occupiedNames, setOccupiedNames] = useState<Set<string>>(new Set())
  useEffect(() => {
    Promise.all([getCategories(), getLocations(), findFestival('Idea Festival')])
      .then(async ([nextCategories, nextLocations, festival]) => {
        setCategories(nextCategories)
        setLocations(nextLocations)
        setCategoryId(String(nextCategories[0]?.id ?? ''))
        setLocationId(String(nextLocations[0]?.id ?? ''))
        if (festival) {
          const booths = await getBooths(festival.id, null)
          setOccupiedNames(
            new Set(booths.map((booth) => booth.locationName).filter(Boolean) as string[]),
          )
        }
      })
      .catch(() => setStatus('분류와 위치 정보를 불러오지 못했어요.'))
  }, [])
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !description.trim() || !categoryId || !locationId)
      return setStatus('모든 항목을 입력해주세요.')
    setBusy(true)
    setStatus('')
    try {
      const [festival, user] = await Promise.all([findFestival('Idea Festival'), getMe()])
      if (!festival) throw new Error('Idea Festival 축제 정보를 찾지 못했어요.')
      await createBooth({
        festivalId: festival.id,
        userId: user.userId,
        categoryId: Number(categoryId),
        locationId: Number(locationId),
        name: name.trim(),
        description: description.trim(),
      })
      setStatus('부스가 등록됐어요.')
      setName('')
      setDescription('')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '부스 등록에 실패했어요.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h1 className="font-wg-display text-4xl font-bold text-wg-primary">부스 등록</h1>
      <p className="mt-3 text-wg-sub">Idea Festival에서 운영할 부스와 자리를 골라주세요.</p>
      <form onSubmit={submit} className="mt-8 max-w-xl rounded-2xl border border-wg-border p-6">
        {[
          ['부스 이름', name, setName],
          ['부스 설명', description, setDescription],
        ].map(([label, value, setter]) => (
          <label key={label as string} className="mb-4 block text-sm font-bold">
            {label as string}
            <input
              value={value as string}
              onChange={(event) =>
                (setter as React.Dispatch<React.SetStateAction<string>>)(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-wg-border px-3 py-3 font-normal"
              placeholder={label as string}
            />
          </label>
        ))}
        <label className="mb-4 block text-sm font-bold">
          분류
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="mt-2 w-full rounded-lg border border-wg-border px-3 py-3 font-normal"
          >
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mb-5">
          <BoothLocationPicker
            locations={locations}
            selectedId={locationId}
            occupiedNames={occupiedNames}
            onChange={setLocationId}
          />
        </div>
        {status && <p className="mb-4 text-sm text-wg-sub">{status}</p>}
        <button
          disabled={busy}
          className="rounded-lg bg-wg-primary px-5 py-3 font-bold text-white disabled:opacity-50"
        >
          {busy ? '등록 중...' : '부스 등록하기'}
        </button>
      </form>
    </>
  )
}
function Chat() {
  return (
    <>
      <h1 className="font-wg-display text-4xl font-bold text-wg-primary">응원 톡</h1>
      <p className="mt-3 text-wg-sub">Idea Festival에 온 모두가 함께 보는 채팅이에요.</p>
      <div className="mt-8 max-w-2xl rounded-2xl border border-wg-border p-5">
        <p className="rounded-xl bg-wg-tint p-3">
          와구리다 부스 줄 엄청 길어요 <span className="float-right text-xs">15:08</span>
        </p>
        <p className="mt-3 rounded-xl bg-wg-gray p-3">
          피니온 발표 진짜 잘했다 <span className="float-right text-xs">15:09</span>
        </p>
        <div className="mt-6 flex gap-2">
          <input
            className="flex-1 rounded-lg border border-wg-border px-3 py-3"
            placeholder="응원 메시지를 보내보세요"
          />
          <button className="rounded-lg bg-wg-primary px-4 font-bold text-white">보내기</button>
        </div>
      </div>
    </>
  )
}

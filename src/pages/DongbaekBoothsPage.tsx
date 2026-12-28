import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { getCategories } from '../apis/category'
import { BoothList } from '../components/BoothSection'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import Input from '../components/Input'
import PillButton from '../components/PillButton'
import { useBooths } from '../hooks/useBooths'
import type { Booth, Grade } from '../types/booth'
import type { Category } from '../types/category'
import { checkArray } from '../utils/checkArray'
import { formatFestivalDate } from '../utils/festivalDate'
import { findUpcomingFestival } from '../utils/festivals'

const GRADES: { value: Grade | null; label: string }[] = [
  { value: null, label: '전체' },
  { value: 1, label: '1학년' },
  { value: 2, label: '2학년' },
  { value: 3, label: '3학년' },
]

// 주소의 ?grade= 값을 학년으로 바꾸기 (1, 2, 3이 아니면 전체)
const toGrade = (value: string | null): Grade | null =>
  value === '1' || value === '2' || value === '3' ? (Number(value) as Grade) : null

const dongbaek = findUpcomingFestival('동백제')
// "2026.12.28 · 각 반 및 금봉관 2층 강당" (없는 값은 빼고 이어 붙임)
const schedule = [
  dongbaek?.startDate && formatFestivalDate(dongbaek.startDate, dongbaek.endDate),
  dongbaek?.place,
]
  .filter(Boolean)
  .join(' · ')

// 동백제 부스 보기 (시안 Booths.html): /dongbaek/booths, /dongbaek/booths?grade=1
function DongbaekBoothsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const grade = toGrade(searchParams.get('grade')) // 학년은 주소에 저장 (새로고침해도 유지)
  const [category, setCategory] = useState<string | null>(null) // null이면 모든 분류
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  // 전체를 한 번만 불러오고 아래에서 거름 → 탭을 바꿔도 다시 기다리지 않음
  const { state, retry } = useBooths('동백제', null)

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시
    getCategories()
      .then((list) => {
        if (!ignore) setCategories(checkArray(list))
      })
      // 분류를 못 불러와도 부스는 볼 수 있음 ("모든 분류" 탭만 남음)
      .catch((error: unknown) => console.error(error))
    return () => {
      ignore = true
    }
  }, [])

  // 학년, 분류, 검색어에 모두 맞는 부스만 남김
  const keyword = query.trim().toLowerCase()
  const isMatch = (booth: Booth) =>
    (!grade || booth.grade === grade) &&
    (!category || booth.categoryName === category) &&
    `${booth.name} ${booth.categoryName ?? ''}`.toLowerCase().includes(keyword)
  const filteredState =
    state.status === 'success' ? { ...state, booths: state.booths.filter(isMatch) } : state
  const hasBooths = state.status === 'success' && state.booths.length > 0

  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="booths" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            부스
          </h1>
          {schedule && <p className="leading-[1.6] text-wg-sub">{schedule}</p>}
        </div>

        <div className="flex flex-col gap-3">
          {/* 넓으면 왼쪽 학년 탭 + 오른쪽 검색창, 좁으면 위아래로 */}
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
            <div role="group" aria-label="학년" className="flex flex-wrap gap-1.75">
              {GRADES.map(({ value, label }) => (
                <PillButton
                  key={label}
                  isSelected={grade === value}
                  onClick={() => setSearchParams(value ? { grade: String(value) } : {})}
                >
                  {label}
                </PillButton>
              ))}
            </div>
            <div className="w-full md:max-w-80">
              <Input
                id="booth-search"
                type="search"
                label="부스 이름이나 분류 검색"
                hideLabel
                placeholder="부스 이름이나 분류 검색"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>
          <div role="group" aria-label="분류" className="flex flex-wrap gap-1.75">
            <PillButton isSelected={category === null} onClick={() => setCategory(null)}>
              모든 분류
            </PillButton>
            {categories.map(({ id, name }) => (
              <PillButton key={id} isSelected={category === name} onClick={() => setCategory(name)}>
                {name}
              </PillButton>
            ))}
          </div>
        </div>

        <section className="flex flex-col gap-3.5">
          <h2 className="text-lg font-bold tracking-[-0.01em] text-wg-primary">
            부스{' '}
            {filteredState.status === 'success' && (
              <span className="font-medium text-wg-sub">{filteredState.booths.length}</span>
            )}
          </h2>
          <BoothList
            grade={grade}
            state={filteredState}
            onRetry={retry}
            emptyText={
              hasBooths ? '조건에 맞는 부스가 없어요. 다른 학년이나 분류를 골라보세요.' : undefined
            }
          />
        </section>
      </div>
    </FestivalLayout>
  )
}

export default DongbaekBoothsPage

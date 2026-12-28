import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { createBooth } from '../../apis/booth'
import { getCategories } from '../../apis/category'
import { ApiError } from '../../apis/client'
import { findFestival } from '../../apis/festival'
import { getLocations } from '../../apis/location'
import { getMe } from '../../apis/user'
import BoothCard from '../../components/BoothCard'
import Input from '../../components/Input'
import PillButton from '../../components/PillButton'
import TextArea from '../../components/TextArea'
import { useLoginState } from '../../hooks/useLoginState'
import type { Grade } from '../../types/booth'
import type { Category } from '../../types/category'
import type { LocationItem } from '../../types/location'
import { checkArray } from '../../utils/checkArray'

const GRADES: Grade[] = [1, 2, 3]

// 고르기 칸 모양 (Input과 같은 높이·테두리)
const SELECT =
  'min-h-10.5 w-full rounded-wg-btn border border-wg-border bg-white px-3.5 py-2.5 text-sm text-wg-text outline-none focus:border-wg-primary disabled:opacity-50'

// 서버 에러 code → 화면 문구
// TODO: 백엔드에서 부스 등록 에러 code 목록을 받으면 추가하기
const ERROR_MESSAGES: Record<string, string> = {
  INVALID_GRADE: '학년은 1~3학년 중에서 골라주세요.',
  BAD_REQUEST: '부스를 등록하지 못했어요. 입력한 내용을 확인해주세요.',
  UNAUTHORIZED: '로그인이 필요해요. 다시 로그인해주세요.',
  FORBIDDEN: '부스를 등록할 권한이 없어요.',
  INTERNAL_ERROR: '서버에 문제가 생겼어요. 잠시 후 다시 시도해주세요.',
}

// 모르는 code나 인터넷 오류는 기본 문구로 (자세한 원인은 개발자 도구에서만 확인)
const toErrorMessage = (error: unknown) =>
  (error instanceof ApiError && ERROR_MESSAGES[error.code]) ||
  '부스를 등록하지 못했어요. 잠시 후 다시 시도해주세요.'

// 동백제 부스 등록 폼 (시안 BoothForm.html). 부스 등록, 이벤트 부스 페이지가 같이 씀
export default function BoothForm() {
  const navigate = useNavigate()
  const loginState = useLoginState()
  const [categories, setCategories] = useState<Category[]>([])
  const [locations, setLocations] = useState<LocationItem[]>([])
  const [optionStatus, setOptionStatus] = useState<'loading' | 'error' | 'success'>('loading')
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 분류·위치를 다시 불러옴

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('') // select 값은 글자라서 보낼 때는 고른 항목의 id를 씀
  const [locationId, setLocationId] = useState('')
  const [grade, setGrade] = useState<Grade | null>(null)
  const [description, setDescription] = useState('')
  const [password, setPassword] = useState('')
  const [isBusy, setIsBusy] = useState(false) // 등록 중에는 버튼을 막아서 두 번 보내지 않게
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시
    Promise.all([getCategories(), getLocations()])
      .then(([categoryList, locationList]) => {
        if (ignore) return
        setCategories(checkArray(categoryList))
        // 1학년 1반, 1학년 2반 ... 순서로 정렬
        setLocations(
          [...checkArray(locationList)].sort((a, b) =>
            a.name.localeCompare(b.name, 'ko', { numeric: true }),
          ),
        )
        setOptionStatus('success')
      })
      .catch((caught: unknown) => {
        if (ignore) return
        console.error(caught)
        setOptionStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [tryCount])

  // 로그인을 안 했거나 등록하다가 만료되면 로그인 페이지로
  if (loginState === 'loggedOut') return <Navigate to="/login" replace />

  const category = categories.find(({ id }) => String(id) === categoryId)
  const location = locations.find(({ id }) => String(id) === locationId)

  // '2학년 1반'을 고르면 운영 학년도 2학년으로 맞춰 줌 (직접 바꿀 수 있음)
  const handleLocationChange = (nextId: string) => {
    setLocationId(nextId)
    const nextName = locations.find(({ id }) => String(id) === nextId)?.name ?? ''
    const match = nextName.match(/^([1-3])학년/)
    if (match) setGrade(Number(match[1]) as Grade)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // 새로고침 막기
    if (isBusy) return
    if (!name.trim() || !category || !location || !grade || !description.trim() || !password) {
      setError('모든 항목을 입력해주세요.')
      return
    }

    setIsBusy(true)
    setError('')
    try {
      const [festival, me] = await Promise.all([findFestival('동백제'), getMe()])
      if (!festival) {
        setError('동백제 정보가 아직 없어요. 관리자에게 문의해주세요.')
        return
      }
      await createBooth({
        festivalId: festival.id,
        userId: me.userId,
        categoryId: category.id,
        locationId: location.id,
        grade,
        name: name.trim(),
        description: description.trim(),
        password,
      })
      navigate(`/dongbaek/booths?grade=${grade}`) // 방금 등록한 부스의 학년 탭으로
    } catch (caught) {
      console.error(caught)
      setError(toErrorMessage(caught))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-8.5 lg:flex-row lg:items-start">
      <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-1 flex-col gap-5">
        <Input
          id="booth-name"
          label="부스 이름"
          placeholder="예: 라면가게"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <div className="grid gap-4.25 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.75">
            <label htmlFor="booth-category" className="text-[13px] font-bold">
              분류
            </label>
            <select
              id="booth-category"
              value={categoryId}
              disabled={optionStatus !== 'success'}
              onChange={(event) => setCategoryId(event.target.value)}
              className={SELECT}
            >
              <option value="" disabled>
                분류를 골라주세요
              </option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-0 flex-col gap-1.75">
            <label htmlFor="booth-location" className="text-[13px] font-bold">
              위치 (학년·반)
            </label>
            <select
              id="booth-location"
              value={locationId}
              disabled={optionStatus !== 'success'}
              onChange={(event) => handleLocationChange(event.target.value)}
              className={SELECT}
            >
              <option value="" disabled>
                위치를 골라주세요
              </option>
              {locations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {optionStatus === 'error' && (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-wg-danger">
            <p>분류와 위치를 불러오지 못했어요.</p>
            <button
              type="button"
              onClick={() => {
                setOptionStatus('loading')
                setTryCount((count) => count + 1)
              }}
              className="font-semibold text-wg-primary underline"
            >
              다시 시도
            </button>
          </div>
        )}

        <fieldset className="min-w-0">
          <legend className="pb-1.75 text-[13px] font-bold">운영 학년</legend>
          <div className="flex flex-wrap gap-1.75">
            {GRADES.map((value) => (
              <PillButton key={value} isSelected={grade === value} onClick={() => setGrade(value)}>
                {value}학년
              </PillButton>
            ))}
          </div>
        </fieldset>

        <TextArea
          id="booth-description"
          label="부스 설명"
          placeholder="무엇을 하는 부스인지 적어주세요"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <Input
          id="booth-password"
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          placeholder="비밀번호"
          hint="수정하거나 삭제할 때 필요해요. 잊지 않게 적어두세요."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && (
          <p role="alert" className="text-wg-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn bg-wg-primary px-6.75 font-semibold text-white disabled:opacity-50"
          >
            {isBusy ? '등록 중...' : '부스 등록하기'}
          </button>
          <Link
            to="/dongbaek/booths"
            className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
          >
            취소
          </Link>
        </div>
      </form>

      {/* 미리보기: 부스 보기와 같은 카드 */}
      <aside className="flex min-w-0 flex-col gap-3 lg:w-72 lg:shrink-0">
        <h2 className="font-bold text-wg-sub">이렇게 보여요</h2>
        <BoothCard
          booth={{
            name: name || '부스 이름',
            description: description || '부스 설명이 여기에 보여요',
            locationName: location?.name ?? null,
            categoryName: category?.name ?? null,
          }}
        />
      </aside>
    </div>
  )
}

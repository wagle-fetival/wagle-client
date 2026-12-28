import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { ApiError } from '../apis/client'
import { findFestival } from '../apis/festival'
import { createPerformance } from '../apis/performance'
import { getMe } from '../apis/user'
import FestivalLayout from '../components/FestivalLayout'
import Input from '../components/Input'
import PerformancePreview from '../components/PerformancePreview'
import SportsSidebar from '../components/SportsSidebar'
import TextArea from '../components/TextArea'
import { isLoggedIn } from '../utils/auth'

// 에러를 화면 문구로 바꾸기 (자세한 원인은 개발자 도구에서만 확인)
const toErrorMessage = (error: unknown) => {
  // 시간·장소·userId를 빼고 보냈을 때 서버가 거절하는 경우도 여기 (백엔드 확인 필요)
  if (error instanceof ApiError && error.status === 400) {
    return '공연을 등록하지 못했어요. 입력한 내용을 확인해주세요.'
  }
  return '잠시 후 다시 시도해주세요.'
}

// 체육대회 공연 등록 (시안 SportStageForm.html): /sports/performances/new
// 팀 결정: 공연 시간·장소는 관리자만 정해서 입력칸이 없음
function SportsPerformanceFormPage() {
  const navigate = useNavigate()
  const [performer, setPerformer] = useState('')
  const [genre, setGenre] = useState('')
  const [description, setDescription] = useState('')
  const [password, setPassword] = useState('')
  const [isBusy, setIsBusy] = useState(false) // 등록 중에는 버튼을 막아서 두 번 보내지 않게
  const [error, setError] = useState('')

  // 로그인을 안 했으면 로그인 페이지로 (replace: 뒤로 가기로 이 화면에 다시 오지 않게)
  if (!isLoggedIn()) return <Navigate to="/login" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // 새로고침 막기
    if (isBusy) return

    if (!performer.trim() || !description.trim() || !password) {
      setError('공연 팀 이름, 공연 소개, 비밀번호를 적어주세요.')
      return
    }

    setIsBusy(true)
    setError('')
    try {
      // 축제 id는 코드에 쓰지 않고 이름으로 찾음
      const festival = await findFestival('체육대회')
      if (!festival) {
        setError('체육대회 정보가 아직 없어요. 관리자에게 문의해주세요.')
        return
      }

      const me = await getMe()
      await createPerformance({
        festivalId: festival.id,
        userId: me.userId,
        performer: performer.trim(),
        genre: genre.trim() || undefined, // 장르는 선택: 비어 있으면 아예 안 보냄
        description: description.trim(),
        password,
      })
      navigate('/sports/performances') // 등록한 팀을 목록에서 바로 확인
    } catch (caught) {
      // 로그인이 만료됐으면 로그인 페이지로
      if (caught instanceof ApiError && caught.status === 401) {
        navigate('/login', { replace: true })
        return
      }
      console.error(caught)
      setError(toErrorMessage(caught))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <FestivalLayout festival="sports" sidebar={<SportsSidebar active="performanceForm" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">체육대회</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            공연 등록
          </h1>
          <p className="leading-[1.6] text-wg-sub">무대에 오를 팀과 공연을 소개해주세요.</p>
        </div>

        {/* 넓으면 왼쪽 폼 + 오른쪽 미리보기, 좁으면 위아래로 */}
        <div className="flex flex-wrap items-start gap-8.5">
          <form
            onSubmit={handleSubmit}
            className="flex min-w-0 flex-[1_1_391px] flex-col gap-5"
            noValidate
          >
            {/* 팀 이름 + 장르: 넓으면 2칸, 좁으면 1칸 */}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(187px,100%),1fr))] gap-4.25">
              <Input
                id="sports-performer"
                label="공연 팀 이름"
                placeholder="예: GSM 댄스팀"
                value={performer}
                onChange={(event) => setPerformer(event.target.value)}
                disabled={isBusy}
              />
              <Input
                id="sports-genre"
                label="장르 (선택)"
                placeholder="예: 밴드, 댄스"
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
                disabled={isBusy}
              />
            </div>
            <TextArea
              id="sports-description"
              label="공연 소개"
              placeholder="어떤 무대인지 적어주세요"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isBusy}
            />
            <Input
              id="sports-password"
              type="password"
              label="비밀번호"
              placeholder="비밀번호"
              autoComplete="new-password"
              hint="수정하거나 삭제할 때 필요해요. 잊지 않게 적어두세요."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isBusy}
            />

            {error && (
              <p role="alert" className="text-[13px] text-wg-danger">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn bg-wg-primary px-6.75 font-semibold whitespace-nowrap text-white disabled:opacity-50"
              >
                {isBusy ? '등록하는 중...' : '공연 등록하기'}
              </button>
              <Link
                to="/sports/performances"
                className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary"
              >
                취소
              </Link>
            </div>
          </form>

          <PerformancePreview performer={performer} genre={genre} description={description} />
        </div>
      </div>
    </FestivalLayout>
  )
}

export default SportsPerformanceFormPage

import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import { ApiError, toServerUrl } from '../apis/client'
import { deleteProfileImage, logout, updateMyName, uploadProfileImage } from '../apis/user'
import BottomNav from '../components/BottomNav'
import Header from '../components/Header'
import Input from '../components/Input'
import { useMe } from '../hooks/useMe'
import { useMyItems } from '../hooks/useMyItems'
import type { User } from '../types/user'
import { isLoggedIn, markLoggedOut } from '../utils/auth'

const NAME_REGEX = /^[가-힣]{2,5}$/ // 이름 규칙: 한글 2~5자
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] // 올릴 수 있는 사진 형식
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB

// 화면 문구 (프론트 검사와 서버 에러에서 같이 씀)
const NAME_RULE = '한글 2~5자로 적어주세요.'
const IMAGE_TYPE_RULE = 'jpg, png, webp 사진만 올릴 수 있어요.'
const IMAGE_SIZE_RULE = '5MB 이하 사진만 올릴 수 있어요.'
const LOGIN_EXPIRED = '로그인이 만료됐어요. 다시 로그인해 주세요.'
const TRY_AGAIN = '잠시 후 다시 시도해주세요.'

// 시안 흰 테두리 버튼 (사진 바꾸기, 삭제, 로그아웃, 목록의 수정·삭제)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center gap-1.75 rounded-wg-btn border border-wg-outline bg-white px-3.5 font-semibold whitespace-nowrap disabled:opacity-50'

// 사진 올리기·삭제 에러 → 화면 문구
// 413은 서버 앞단에서 JSON이 아닌 응답으로 올 수도 있어서 상태 코드로도 확인
const toPhotoErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.code === 'FILE_TOO_LARGE' || error.status === 413) return IMAGE_SIZE_RULE
    if (error.code === 'PROFILE_IMAGE_INVALID_TYPE') return IMAGE_TYPE_RULE
    if (error.status === 401) return LOGIN_EXPIRED
  }
  return TRY_AGAIN
}

// 이름 저장 에러 → 화면 문구
const toNameErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.code === 'INVALID_NAME') return NAME_RULE
    if (error.code === 'FORBIDDEN' || error.status === 403) return '본인 계정만 수정할 수 있어요.'
    if (error.status === 401) return LOGIN_EXPIRED
  }
  return TRY_AGAIN
}

// 내 정보 페이지 (시안 MyPage.html): /mypage
function MyPage() {
  // 로그인 기록이 없으면 서버에 묻지 않고 바로 로그인 화면으로 (replace: 뒤로가기로 다시 오지 않게)
  if (!isLoggedIn()) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-white text-wg-text">
      <Header active="mypage" />
      <MyPageContent />
      <BottomNav active="mypage" />
    </div>
  )
}

function MyPageContent() {
  const navigate = useNavigate()
  const { state, retry, setUser } = useMe()

  // 로그인이 만료됐으면 로그인 화면으로
  if (state.status === 'unauthorized') return <Navigate to="/login" replace />

  // 로그아웃: 서버 요청이 실패해도 로그인 기록은 지움
  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 요청에 실패했어요.', error)
    } finally {
      markLoggedOut()
      navigate('/', { replace: true })
    }
  }

  return (
    // 최대 폭 884px, 위 41px / 아래 68px 여백 (휴대폰은 아래 메뉴에 가리지 않게 더 줌)
    <main className="mx-auto flex max-w-221 flex-col gap-10.25 px-6.75 pt-10.25 pb-28 text-sm break-keep lg:pb-17">
      <h1 className="font-wg-display text-[31px] font-bold text-wg-primary">내 정보</h1>

      {state.status === 'loading' && <p className="text-wg-sub">내 정보를 불러오고 있어요...</p>}
      {state.status === 'error' && (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="font-semibold text-wg-danger">
            내 정보를 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={`${OUTLINE_BUTTON} text-wg-primary`}>
            다시 시도
          </button>
        </div>
      )}
      {state.status === 'success' && (
        <>
          <ProfileSection user={state.user} onUserChange={setUser} />
          {/* 내 userId를 알아야 내 것만 고를 수 있어서 내 정보를 받은 뒤에 보여줌 */}
          <MyItemsSection userId={state.user.userId} />
        </>
      )}

      {/* 맨 아래 버튼들 */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleLogout}
          className={`${OUTLINE_BUTTON} px-4.75 text-wg-primary`}
        >
          로그아웃
        </button>
        {/* TODO: 관리자 페이지가 생기면 user.role === 'ADMIN'일 때만 "관리자 화면" 버튼 보여주기
            (백엔드 안내: 관리자는 'ADMIN', 일반 회원은 'USER') */}
      </div>
    </main>
  )
}

type ProfileSectionProps = {
  user: User
  onUserChange: (user: User) => void // 서버가 돌려준 새 회원 정보로 화면 바꾸기
}

// 프로필: 왼쪽 사진 + 오른쪽 이름·이메일
function ProfileSection({ user, onUserChange }: ProfileSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null) // 숨겨 둔 파일 선택 칸
  const [isPhotoBusy, setIsPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [name, setName] = useState(user.name)
  const [nameError, setNameError] = useState<string | undefined>()
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false) // "저장했어요" 표시

  // 사진 고르면: 형식·크기를 먼저 확인 → 서버에 올리기 (서버도 한 번 더 검사함)
  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 사진을 다시 골라도 onChange가 실행되게 비움
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type)) return setPhotoError(IMAGE_TYPE_RULE)
    if (file.size > MAX_IMAGE_SIZE) return setPhotoError(IMAGE_SIZE_RULE)

    setPhotoError(null)
    setIsPhotoBusy(true)
    try {
      onUserChange(await uploadProfileImage(file))
    } catch (error) {
      setPhotoError(toPhotoErrorMessage(error))
    } finally {
      setIsPhotoBusy(false)
    }
  }

  const handlePhotoDelete = async () => {
    setPhotoError(null)
    setIsPhotoBusy(true)
    try {
      onUserChange(await deleteProfileImage())
    } catch (error) {
      setPhotoError(toPhotoErrorMessage(error))
    } finally {
      setIsPhotoBusy(false)
    }
  }

  // 이름 저장: 앞뒤 공백을 빼고 규칙 확인 → 서버에 저장 (서버는 nickname으로 받고 name으로 돌려줌)
  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!NAME_REGEX.test(trimmed)) return setNameError(NAME_RULE)

    setIsSaving(true)
    try {
      const updated = await updateMyName(user.userId, trimmed)
      onUserChange(updated)
      setName(updated.name)
      setSaved(true)
    } catch (error) {
      setNameError(toNameErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    // 넓으면 왼쪽·오른쪽 2칸, 좁으면 위아래로 (flex-wrap)
    <section className="flex flex-wrap items-start gap-x-10.25 gap-y-6.75">
      {/* 왼쪽: 사진 */}
      <div className="flex flex-col items-center gap-3.5">
        {user.profileImage ? (
          // 서버가 주는 경로(/uploads/...) 앞에 서버 주소를 붙여서 엶
          <img
            src={toServerUrl(user.profileImage)}
            alt="프로필 사진"
            className="size-32.25 rounded-full object-cover"
          />
        ) : (
          // 사진이 없으면 연한 갈색 동그라미 + 사람 그림
          <div className="grid size-32.25 place-items-center rounded-full bg-wg-tint text-wg-text">
            <svg
              aria-hidden="true"
              width="61"
              height="61"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
            </svg>
          </div>
        )}

        {/* 화면에는 숨기고, "사진 바꾸기" 버튼으로 엶 */}
        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          onChange={handlePhotoChange}
          className="hidden"
        />
        <div className="flex gap-1.75">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isPhotoBusy}
            className={`${OUTLINE_BUTTON} text-wg-primary`}
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M4 8h4l1.5-2.5h5L16 8h4v11H4V8z" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
            사진 바꾸기
          </button>
          {/* 사진이 없으면 지울 게 없어서 막음 */}
          <button
            type="button"
            onClick={handlePhotoDelete}
            disabled={isPhotoBusy || !user.profileImage}
            className={`${OUTLINE_BUTTON} text-wg-danger`}
          >
            삭제
          </button>
        </div>
        {photoError ? (
          <p role="alert" className="text-[13px] text-wg-danger">
            {photoError}
          </p>
        ) : (
          <span className="text-[13px] text-wg-sub">jpg, png, webp · 5MB 이하</span>
        )}
      </div>

      {/* 오른쪽: 이름, 이메일, 저장 (basis-80.75: 323px보다 좁아지면 아래 줄로) */}
      <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 basis-80.75 flex-col gap-4.75">
        <Input
          id="name"
          label="이름"
          value={name}
          hint={NAME_RULE}
          error={nameError}
          onChange={(event) => {
            setName(event.target.value)
            setNameError(undefined)
            setSaved(false)
          }}
        />
        {/* 학교 이메일: DataGSM 계정이라 바꿀 수 없어서 글자로만 보여줌 */}
        <div className="flex flex-col gap-1.25">
          <span className="text-[13px] font-bold">학교 이메일</span>
          <span>{user.email}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-10.25 items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white disabled:opacity-50"
          >
            {isSaving ? '저장 중...' : '저장하기'}
          </button>
          {saved && (
            <span role="status" className="text-[13px] font-semibold text-wg-primary">
              저장했어요
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

// 내가 등록한 부스와 공연 (시안 MyPage.html 아래 목록)
function MyItemsSection({ userId }: { userId: number }) {
  const { state, retry } = useMyItems(userId)

  return (
    <section className="flex flex-col gap-1.75">
      <h2 className="text-xl font-bold tracking-[-0.01em] text-wg-primary">
        내가 등록한 부스와 공연
      </h2>

      {state.status === 'loading' && (
        <p className="border-b border-wg-line py-4.25 text-wg-sub">목록을 불러오고 있어요...</p>
      )}

      {state.status === 'error' && (
        <div className="flex flex-wrap items-center gap-3 border-b border-wg-line py-4.25">
          <p role="alert" className="text-wg-danger">
            목록을 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={`${OUTLINE_BUTTON} text-wg-primary`}>
            다시 시도
          </button>
        </div>
      )}

      {state.status === 'success' && state.items.length === 0 && (
        <p className="border-b border-wg-line py-4.25 text-wg-sub">
          아직 등록한 부스나 공연이 없어요.
        </p>
      )}

      {state.status === 'success' && state.items.length > 0 && (
        <ul>
          {state.items.map((item) => (
            // 한 줄: 왼쪽 큰 글자 + 이름·설명 + 수정·삭제 (좁으면 버튼이 아래로)
            <li
              key={item.key}
              className="flex flex-wrap items-center gap-x-4.25 gap-y-3 border-b border-wg-line py-4.25"
            >
              <span className="min-w-12 shrink-0 text-[17px] leading-[1.1] font-bold tracking-[-0.01em] text-wg-primary">
                {item.lead}
              </span>
              <div className="flex min-w-0 flex-[1_1_170px] flex-col gap-0.75">
                <h3 className="text-base font-bold tracking-[-0.025em]">{item.title}</h3>
                <p className="text-[13px] text-wg-sub">{item.detail}</p>
              </div>
              {/* TODO: 부스·공연 수정 페이지가 생기면 수정 버튼 연결하기
                  (팀원의 /festival/edit는 id를 받지 않고 서버 요청도 없는 폼이라 아직 연결하지 않음)
                  TODO: 삭제는 DELETE /api/booths/{id}, /api/perfor/{id}에 등록할 때 정한 비밀번호를
                  { password }로 보내야 함 → 비밀번호 입력 화면을 만들면 연결하기 */}
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled
                  className={`${OUTLINE_BUTTON} px-4.75 text-wg-primary`}
                >
                  수정
                </button>
                <button
                  type="button"
                  disabled
                  className={`${OUTLINE_BUTTON} px-4.75 text-wg-danger`}
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default MyPage

import { useRef, useState, type ChangeEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { ApiError, toServerUrl } from '../apis/client'
import { deleteProfileImage, logout, uploadProfileImage } from '../apis/user'
import BoothPosterButtons from '../components/BoothPosterButtons'
import BottomNav from '../components/BottomNav'
import Header from '../components/Header'
import { useMe } from '../hooks/useMe'
import { useMyItems } from '../hooks/useMyItems'
import type { User } from '../types/user'
import { isAdmin, isLoggedIn, markLoggedOut } from '../utils/auth'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] // 올릴 수 있는 사진 형식
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB

// 화면 문구 (프론트 검사와 서버 에러에서 같이 씀)
const IMAGE_TYPE_RULE = 'jpg, png, webp 사진만 올릴 수 있어요.'
const IMAGE_SIZE_RULE = '5MB 이하 사진만 올릴 수 있어요.'
const LOGIN_EXPIRED = '로그인이 만료됐어요. 다시 로그인해 주세요.'
const TRY_AGAIN = '잠시 후 다시 시도해주세요.'

// 시안 흰 테두리 버튼 (사진 바꾸기, 삭제, 로그아웃, 목록의 수정·삭제)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center gap-1.75 rounded-wg-btn border border-wg-outline bg-white px-3.5 font-semibold whitespace-nowrap disabled:opacity-50'

// 내용 묶음 카드: 흰 배경 + 연한 회갈색 테두리(wg-border) + 모서리 12px + 안쪽 여백 24px(넓으면 32px)
const CARD = 'rounded-xl border border-wg-border bg-white p-6 sm:p-8'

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
    // 가운데 정렬, 최대 폭 880px, 위 41px / 아래 68px 여백 (휴대폰은 아래 메뉴에 가리지 않게 더 줌)
    // 카드로 묶어서 덩어리 사이는 28px로 줄임
    <main className="mx-auto flex max-w-220 flex-col gap-7 px-6.75 pt-10.25 pb-28 text-sm break-keep lg:pb-17">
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
        {/* 관리자(role이 ADMIN)일 때만 관리자 화면 버튼을 보여줌 */}
        {state.status === 'success' && isAdmin(state.user) && (
          <Link to="/admin" className={`${OUTLINE_BUTTON} px-4.75 text-wg-primary`}>
            {/* 자물쇠 아이콘 (시안 MyPage.html) */}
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
              <rect x="5" y="11" width="14" height="9" rx="2.5" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            관리자 화면
          </Link>
        )}
      </div>
    </main>
  )
}

type InfoRowProps = {
  label: string // 작은 굵은 제목 (예: 이름)
  value: string | number // 보여줄 값 (학번 같은 숫자는 바꾸지 않고 그대로 보여줌)
  note?: string // 값 아래 회색 안내 (없으면 안 보임)
}

// 보기만 하는 정보 한 줄 (표의 한 줄처럼): 왼쪽 라벨 칸(96px) + 오른쪽 값 (+ 안내)
// dt/dd: "이름표 - 값" 짝을 나타내는 HTML 태그 (dl 안에서 씀)
function InfoRow({ label, value, note }: InfoRowProps) {
  return (
    <div className="grid grid-cols-[6rem_1fr] items-baseline gap-x-4 border-b border-wg-line py-3.5 last:border-b-0">
      <dt className="text-[13px] font-bold text-wg-sub">{label}</dt>
      <dd className="flex min-w-0 flex-col gap-1">
        {/* break-all: 긴 이메일이 칸 밖으로 넘치지 않게 아무 데서나 줄바꿈 */}
        <span className="text-[15px] break-all">{value}</span>
        {note && <span className="text-[13px] text-wg-sub">{note}</span>}
      </dd>
    </div>
  )
}

type ProfileSectionProps = {
  user: User
  onUserChange: (user: User) => void // 사진을 바꾼 뒤 서버가 돌려준 새 회원 정보로 화면 바꾸기
}

// 프로필: 왼쪽 사진 + 오른쪽 이름·학번·이메일 (모두 보기만)
function ProfileSection({ user, onUserChange }: ProfileSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null) // 숨겨 둔 파일 선택 칸
  const [isPhotoBusy, setIsPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)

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

  return (
    // 카드 하나: 넓으면 왼쪽·오른쪽 2칸, 좁으면 위아래로 (flex-wrap)
    <section className={`${CARD} flex flex-wrap items-start gap-x-10.25 gap-y-6.75`}>
      {/* 왼쪽: 사진 (그대로) */}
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

      {/* 오른쪽: 이름·학번·이메일 표 (basis-80.75: 323px보다 좁아지면 아래 줄로) */}
      {/* 이름은 DataGSM 로그인 때 실명으로 저장되고 실명제라서 바꿀 수 없음 */}
      <dl className="flex min-w-0 flex-1 basis-80.75 flex-col">
        <InfoRow label="이름" value={user.name} note="DataGSM 계정의 실명이라 바꿀 수 없어요." />
        {/* 학번: 숫자일 때만 보여줌 (선생님 계정 null, 배포 전 서버는 필드 없음 → 줄 전체 숨김) */}
        {typeof user.studentNumber === 'number' && (
          <InfoRow label="학번" value={user.studentNumber} />
        )}
        <InfoRow label="학교 이메일" value={user.email} />
      </dl>
    </section>
  )
}

// 내가 등록한 부스와 공연 (시안 MyPage.html 아래 목록) - 프로필과 같은 카드로 묶음
// 카드 테두리가 있으니 안내 문구에는 아래 선을 빼고, 목록은 마지막 줄의 아래 선만 뺌
function MyItemsSection({ userId }: { userId: number }) {
  const { state, retry } = useMyItems(userId)

  return (
    <section className={`${CARD} flex flex-col gap-1.75`}>
      <h2 className="text-xl font-bold tracking-[-0.01em] text-wg-primary">
        내가 등록한 부스와 공연
      </h2>

      {state.status === 'loading' && (
        <p className="py-4.25 text-wg-sub">목록을 불러오고 있어요...</p>
      )}

      {state.status === 'error' && (
        <div className="flex flex-wrap items-center gap-3 py-4.25">
          <p role="alert" className="text-wg-danger">
            목록을 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={`${OUTLINE_BUTTON} text-wg-primary`}>
            다시 시도
          </button>
        </div>
      )}

      {state.status === 'success' && state.items.length === 0 && (
        <p className="py-4.25 text-wg-sub">아직 등록한 부스나 공연이 없어요.</p>
      )}

      {/* 부스가 하나도 없으면 포스터 안내 (공연만 등록한 사람에게도 보임) */}
      {state.status === 'success' && !state.items.some((item) => item.kind === 'booth') && (
        <p className="py-2 text-wg-sub">
          부스를 등록하면 포스터를 올릴 수 있어요.{' '}
          <Link to="/dongbaek/booths/new" className="font-semibold text-wg-primary underline">
            부스 등록하기
          </Link>
        </p>
      )}

      {state.status === 'success' && state.items.length > 0 && (
        <ul>
          {state.items.map((item) => (
            // 한 줄: 왼쪽 큰 글자 + 이름·설명 + 수정·삭제 (좁으면 버튼이 아래로)
            <li
              key={item.key}
              className="flex flex-wrap items-center gap-x-4.25 gap-y-3 border-b border-wg-line py-4.25 last:border-b-0"
            >
              <span className="min-w-12 shrink-0 text-[17px] leading-[1.1] font-bold tracking-[-0.01em] text-wg-primary">
                {item.lead}
              </span>
              <div className="flex min-w-0 flex-[1_1_170px] flex-col gap-0.75">
                <h3 className="text-base font-bold tracking-[-0.025em]">{item.title}</h3>
                <p className="text-[13px] text-wg-sub">{item.detail}</p>
              </div>
              {/* 포스터 올리기·바꾸기·삭제: 부스 줄에만 있음 */}
              {item.booth && <BoothPosterButtons booth={item.booth} />}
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

import { useRef, useState, type ChangeEvent } from 'react'

import { deleteBoothPoster, uploadBoothPoster } from '../apis/booth'
import { ApiError } from '../apis/client'
import type { Booth } from '../types/booth'

const POSTER_TYPES = ['image/jpeg', 'image/png'] // 올릴 수 있는 포스터 형식
const MAX_POSTER_SIZE = 5 * 1024 * 1024 // 5MB

const POSTER_TYPE_RULE = 'jpg, png 사진만 올릴 수 있어요.'
const POSTER_SIZE_RULE = '5MB 이하 사진만 올릴 수 있어요.'

// 내 정보 페이지의 흰 테두리 버튼과 같은 모양
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-3.5 font-semibold whitespace-nowrap disabled:opacity-50'

// 포스터 올리기·삭제 에러 → 화면 문구
const toPosterErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.code === 'FILE_TOO_LARGE' || error.status === 413) return POSTER_SIZE_RULE
    if (error.status === 401) return '로그인이 만료됐어요. 다시 로그인해 주세요.'
    if (error.status === 403) return '이 부스의 포스터를 바꿀 권한이 없어요.'
    // TODO: 백엔드에서 포스터 에러 code 목록을 받으면 code별 문구로 나누기
    // 지금은 모르는 code면 서버가 보낸 한국어 문구를 보여줌
    if (error.code !== 'UNKNOWN' && /[가-힣]/.test(error.message)) return error.message
  }
  return '잠시 후 다시 시도해주세요.'
}

type BoothPosterButtonsProps = {
  booth: Booth
  onChange?: (booth: Booth) => void // 올리기·삭제가 끝나면 서버가 돌려준 부스 정보를 알려줌
}

// 부스 하나의 포스터 버튼 (내 정보 페이지, 관리자의 포스터 카드): 없으면 "포스터 올리기", 있으면 "포스터 바꾸기" + "포스터 삭제"
function BoothPosterButtons({ booth, onChange }: BoothPosterButtonsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null) // 숨겨 둔 파일 선택 칸
  const [hasPoster, setHasPoster] = useState(Boolean(booth.posterUrl))
  const [isBusy, setIsBusy] = useState(false) // 요청 중에는 버튼을 막음
  const [notice, setNotice] = useState('') // 성공 문구
  const [error, setError] = useState('')

  // 올리기·삭제가 같이 쓰는 순서: 버튼 막기 → 요청 → 서버가 돌려준 부스 정보로 버튼 바꾸기
  const run = async (request: () => Promise<Booth>, successMessage: string) => {
    setNotice('')
    setError('')
    setIsBusy(true)
    try {
      const updated = await request()
      setHasPoster(Boolean(updated.posterUrl))
      onChange?.(updated)
      setNotice(successMessage)
    } catch (caught) {
      console.error(caught) // 자세한 원인은 개발자 도구에서만 확인
      setError(toPosterErrorMessage(caught))
    } finally {
      setIsBusy(false)
    }
  }

  // 파일을 고르면: 형식·크기를 먼저 확인 → 서버에 올리기
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 파일을 다시 골라도 onChange가 실행되게 비움
    if (!file) return

    setNotice('')
    if (!POSTER_TYPES.includes(file.type)) return setError(POSTER_TYPE_RULE)
    if (file.size > MAX_POSTER_SIZE) return setError(POSTER_SIZE_RULE)
    void run(() => uploadBoothPoster(booth.boothId, file), '포스터를 올렸어요.')
  }

  const handleDelete = () => {
    if (!window.confirm(`'${booth.name}' 포스터를 삭제할까요?`)) return
    void run(() => deleteBoothPoster(booth.boothId), '포스터를 삭제했어요.')
  }

  return (
    <div className="flex flex-col gap-1.75">
      <input
        ref={fileInputRef}
        type="file"
        accept={POSTER_TYPES.join(',')}
        onChange={handleFileChange}
        aria-label={`${booth.name} 포스터 파일`}
        className="hidden"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isBusy}
          className={`${OUTLINE_BUTTON} text-wg-primary`}
        >
          {hasPoster ? '포스터 바꾸기' : '포스터 올리기'}
        </button>
        {hasPoster && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isBusy}
            className={`${OUTLINE_BUTTON} text-wg-danger`}
          >
            포스터 삭제
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-[13px] text-wg-danger">
          {error}
        </p>
      ) : (
        <p role="status" className="text-[13px] text-wg-sub">
          {isBusy ? '처리하고 있어요...' : notice || 'jpg, png · 5MB 이하'}
        </p>
      )}
    </div>
  )
}

export default BoothPosterButtons

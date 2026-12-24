import type { ReactNode } from 'react'

type RecordFormProps = {
  onSubmit: () => void // 등록하기를 누르거나 Enter를 쳤을 때
  isBusy: boolean // 보내는 중이면 버튼을 막음
  error: string | null // 빨간 에러 문구
  done: string | null // 갈색 완료 문구
  children: ReactNode // 입력칸들
}

// 등록 폼 공통 틀 (시안 AdminRecords.html): 최대 폭 646px, 칸 사이 19px, 아래에 문구 + 등록하기
function RecordForm({ onSubmit, isBusy, error, done, children }: RecordFormProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault() // 폼 제출로 페이지가 새로고침되지 않게 막음
        onSubmit()
      }}
      className="flex max-w-161.5 flex-col gap-4.75"
    >
      {children}

      {error && (
        <p role="alert" className="text-[13px] text-wg-danger">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-[13px] font-semibold text-wg-primary">
          {done}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex min-h-10.5 items-center justify-center rounded-wg-btn bg-wg-primary px-6.75 font-semibold whitespace-nowrap text-white disabled:opacity-50"
        >
          {isBusy ? '등록하고 있어요...' : '등록하기'}
        </button>
      </div>
    </form>
  )
}

// 입력칸 여러 개를 한 줄에 (한 칸 최소 187px, 좁으면 아래로 내려감, 사이 17px)
export function FieldRow({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(187px,100%),1fr))] gap-4.25">
      {children}
    </div>
  )
}

export default RecordForm

import type { ComponentProps, ReactNode } from 'react'

type InputProps = ComponentProps<'input'> & {
  label: string
  hideLabel?: boolean // true면 라벨을 화면에서 숨김 (화면 읽기 프로그램은 그대로 읽음)
  hint?: string // 입력창 아래 회색 안내 (에러가 있으면 에러를 대신 보여줌)
  error?: string
  action?: ReactNode // 입력창 오른쪽에 붙일 버튼 (없어도 됨)
}

// 새 시안 입력창: 굵은 라벨 + 흰 입력칸(테두리 wg-border, 모서리 7px) + 안내 또는 에러
function Input({ label, hideLabel = false, hint, error, action, id, ...rest }: InputProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.75">
      {/* sr-only: 눈에는 안 보이지만 화면 읽기 프로그램은 읽는 Tailwind 클래스 */}
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-[13px] font-bold'}>
        {label}
      </label>

      {/* 입력창 + 오른쪽 버튼 / 높이 42px, 클릭하면 갈색 테두리, 에러면 빨간 테두리 */}
      <div className="flex items-center gap-2">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          className={`min-h-10.5 w-full min-w-0 flex-1 rounded-wg-btn border bg-white px-3.5 py-2.5 text-sm text-wg-text outline-none placeholder:text-wg-sub focus:border-wg-primary disabled:opacity-50 ${error ? 'border-wg-danger' : 'border-wg-border'}`}
          {...rest}
        />
        {action}
      </div>

      {/* 에러가 있으면 빨간 에러, 없으면 회색 안내 */}
      {error ? (
        <p role="alert" className="text-[13px] text-wg-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] text-wg-sub">{hint}</p>
      )}
    </div>
  )
}

export default Input

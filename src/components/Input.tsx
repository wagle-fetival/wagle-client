import type { ComponentProps, ReactNode } from 'react'

type InputProps = ComponentProps<'input'> & {
  label: string
  error?: string
  action?: ReactNode // 입력창 오른쪽에 붙일 버튼 (없어도 됨)
}

function Input({ label, error, action, id, ...rest }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {/* 라벨: 진한 갈색 → 거의 검정(ink) */}
      <label htmlFor={id} className="text-sm font-bold text-ink">
        {label}
      </label>

      {/* 입력창 + 오른쪽 버튼 */}
      <div className="flex items-center gap-2">
        {/* 배경 butter → sand, 안내 글자 caramel, 클릭하면 갈색 테두리 */}
        <input
          id={id}
          className="w-full min-w-0 flex-1 rounded-full bg-sand px-4 py-2 text-sm text-ink outline-none placeholder:text-caramel focus:ring-2 focus:ring-cocoa/40"
          {...rest}
        />
        {action}
      </div>

      {/* 에러 메시지: 입력창 아래 오른쪽 */}
      {error && <p className="text-right text-xs text-error">! {error}</p>}
    </div>
  )
}

export default Inputgit add .
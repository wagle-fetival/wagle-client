import type { ComponentProps } from 'react'

type TextAreaProps = ComponentProps<'textarea'> & {
  label: string
}

// 여러 줄 입력칸 (팀 소개, 설명): Input과 같은 굵은 라벨 + 흰 칸, 높이는 위아래로만 늘릴 수 있음
function TextArea({ label, id, rows = 4, className, ...rest }: TextAreaProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.75">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={`min-h-10.5 w-full resize-y rounded-wg-btn border border-wg-border bg-white px-3.5 py-2.5 text-sm leading-[1.6] text-wg-text outline-none placeholder:text-wg-sub focus:border-wg-primary disabled:opacity-50 ${className ?? ''}`}
        {...rest}
      />
    </div>
  )
}

export default TextArea

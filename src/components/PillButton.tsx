import type { ComponentProps } from 'react'

type PillButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  isSelected: boolean // 골랐으면 true
}

// 시안의 작은 고르기 버튼 (잠금 시간, 자료 종류 탭)
// 고르면 연한 갈색 배경 + 갈색 굵은 글자, 안 고르면 흰 배경 / 높이 37px
function PillButton({ isSelected, ...rest }: PillButtonProps) {
  return (
    <button
      type="button"
      // aria-pressed: 화면 읽기 프로그램에 "눌린 상태"를 알려줌
      aria-pressed={isSelected}
      className={`min-h-9.25 rounded-wg-btn border px-3.75 text-[13px] disabled:cursor-not-allowed disabled:opacity-50 ${isSelected ? 'border-wg-outline-active bg-wg-tint font-bold text-wg-primary' : 'border-wg-outline bg-white font-medium text-wg-text'}`}
      {...rest}
    />
  )
}

export default PillButton

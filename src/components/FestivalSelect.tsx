import type { Festival } from '../types/festival'

type FestivalSelectProps = {
  id: string // label과 select를 잇는 이름
  festivals: Festival[]
  value: number | null // 고른 축제 id
  onChange: (festivalId: number) => void
  disabled?: boolean
}

// "축제" 고르기 칸 (시안 Admin.html, AdminRecords.html의 축제 select)
// 이름이 같은 축제가 여러 해 있을 수 있어서 연도를 같이 보여줌 (예: 동백제 (2026))
function FestivalSelect({ id, festivals, value, onChange, disabled }: FestivalSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.75">
      <label htmlFor={id} className="text-[13px] font-bold">
        축제
      </label>
      <select
        id={id}
        value={value ?? ''}
        disabled={disabled}
        // select 값은 글자로 오니까 숫자로 바꿔서 넘김
        onChange={(event) => onChange(Number(event.target.value))}
        className="min-h-10.5 w-full rounded-wg-btn border border-wg-border bg-white px-3.5 py-2.5 text-sm text-wg-text outline-none focus:border-wg-primary disabled:opacity-50"
      >
        {festivals.map((festival) => (
          <option key={festival.id} value={festival.id}>
            {festival.name} ({festival.year})
          </option>
        ))}
      </select>
    </div>
  )
}

export default FestivalSelect

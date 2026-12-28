import type { LocationItem } from '../types/location'

type Props = {
  locations: LocationItem[]
  selectedId: string
  occupiedNames: Set<string>
  onChange: (locationId: string) => void
}

export default function BoothLocationPicker({
  locations,
  selectedId,
  occupiedNames,
  onChange,
}: Props) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-bold text-wg-primary">부스 자리</legend>
      <div className="rounded-xl border border-wg-border bg-wg-tint/40 p-4">
        <div className="mb-4 rounded-lg bg-wg-primary px-3 py-2 text-center text-xs font-bold tracking-widest text-white">
          무대
        </div>
        <div className="grid grid-cols-4 gap-2">
          {locations.map((location) => {
            const occupied = occupiedNames.has(location.name)
            const selected = selectedId === String(location.id)
            return (
              <button
                key={location.id}
                type="button"
                disabled={occupied}
                onClick={() => onChange(String(location.id))}
                className={`rounded-lg border px-2 py-3 text-sm font-bold transition ${
                  selected
                    ? 'border-wg-primary bg-wg-primary text-white'
                    : occupied
                      ? 'cursor-not-allowed border-wg-border bg-gray-200 text-gray-400 line-through'
                      : 'border-wg-border bg-white text-wg-primary hover:border-wg-primary'
                }`}
                aria-label={`${location.name}${occupied ? ' 이미 선택됨' : ''}`}
              >
                {location.name}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-wg-sub">
          회색으로 표시된 자리는 이미 신청되어 선택할 수 없어요.
        </p>
      </div>
    </fieldset>
  )
}

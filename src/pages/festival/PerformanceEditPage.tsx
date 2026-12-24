import FestivalForm from './FestivalForm'
import FestivalLayout from './FestivalLayout'
export default function PerformanceEditPage() {
  return (
    <FestivalLayout section="edit">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[0.16em] text-wagle-taupe">
            APPLICATION EDIT
          </span>
          <h2 className="mt-2 text-2xl font-bold text-wagle-brown">공연 신청 내용 수정</h2>
        </div>
        <span className="rounded-full bg-[#fff3df] px-3 py-1 text-xs font-bold text-wagle-brown">
          임시 저장
        </span>
      </div>
      <FestivalForm edit cancelTo="/festival/booth" />
    </FestivalLayout>
  )
}

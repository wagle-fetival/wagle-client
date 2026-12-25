import BoothForm from './BoothForm'
import FestivalLayout from '../../components/FestivalLayout'
import FestivalSidebar from '../../components/FestivalSidebar'

export default function EventBoothPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="event-booth" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제 · 부스</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            이벤트 부스 신청
          </h1>
          <p className="leading-[1.6] text-wg-sub">
            축제에서 운영할 이벤트 부스 정보를 입력해주세요.
          </p>
        </div>
        <BoothForm />
      </div>
    </FestivalLayout>
  )
}

import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import BoothForm from './festival/BoothForm'

// 동백제 부스 등록 (시안 BoothForm.html): /dongbaek/booths/new (로그인 필요)
function DongbaekBoothFormPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="booth-form" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            부스 등록
          </h1>
          <p className="leading-[1.6] text-wg-sub">동백제에서 운영할 부스를 알려주세요.</p>
        </div>
        <BoothForm />
      </div>
    </FestivalLayout>
  )
}

export default DongbaekBoothFormPage

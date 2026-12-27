import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import { ChatRoom } from './SportsChatPage'
import { isFestivalInPeriod } from '../utils/festivalPeriod'

export default function DongbaekChatPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="chat" />}>
      <div className="flex flex-col gap-7 pt-7 text-sm break-keep text-wg-text lg:pt-9.5">
        <div className="flex min-w-0 flex-col gap-1.25">
          <span className="font-bold text-wg-accent">동백제</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            실시간 채팅
          </h1>
          <p className="leading-[1.6] text-wg-sub">동백제에 온 모두가 함께 보는 채팅이에요.</p>
        </div>
        {isFestivalInPeriod('동백제') ? (
          <ChatRoom festivalName="동백제" />
        ) : (
          <p className="rounded-xl border border-wg-border bg-white px-6 py-12 text-center text-[15px] text-wg-sub">
            축제 기간에만 실시간 채팅을 이용할 수 있어요.
          </p>
        )}
      </div>
    </FestivalLayout>
  )
}

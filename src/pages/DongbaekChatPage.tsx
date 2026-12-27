import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'
import { ChatRoom } from './SportsChatPage'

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
        <ChatRoom festivalName="동백제" />
      </div>
    </FestivalLayout>
  )
}

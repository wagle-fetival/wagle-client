import eyeOffIcon from '../assets/redesign/eye-off.svg'
import sendIcon from '../assets/redesign/send.svg'
import FestivalLayout from '../components/FestivalLayout'
import FestivalSidebar from '../components/FestivalSidebar'

const messages = [
  { text: '지금 공연 시작해요!', time: '오전 10:38' },
  { text: '너무 기대돼!!', time: '오전 10:40' },
  { text: '공연 시작했어요?', time: '오전 10:43' },
  { text: 'AI 부적절 감지로 블라인드 처리된 채팅입니다', time: '오전 10:50', hidden: true },
  { text: '1-4반 동물원 너무 재미있어요!', time: '오후 2:23' },
  {
    text: 'GSM축제 처음인데 너무 재미있어요ㅜㅜ 1-1반 라면 기가막히게 잘 끓이네요.. 다들 한 번 드셔보세요!! 그리고 1-3반 슬라임카페 귀여운 토핑들이 너무 많아요ㅜㅜ 가서 한번 만들어보세요!!',
    time: '오후 2:44',
    wide: true,
  },
  { text: '쿠키 만들기 부스 곧 마감한다네요..', time: '오후 3:47' },
]

function ChatPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="chat" />}>
      <section className="flex min-h-[calc(100vh-152px)] flex-col gap-6 pb-8 text-wg-text">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[28px] leading-[1.3] font-bold">GSM 실시간 채팅창</h1>
          <span className="text-xs text-[#a8a29e]">미리보기 · 실시간 채팅 연결 준비 중</span>
        </div>

        <section
          aria-label="실시간 채팅 미리보기"
          className="flex min-h-[560px] flex-1 flex-col overflow-hidden rounded-2xl border border-wg-border bg-white"
        >
          <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5 md:p-7">
            {messages.map((message) => (
              <div
                key={`${message.time}-${message.text}`}
                className="flex max-w-full items-end gap-2"
              >
                <div
                  className={`flex max-w-full items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[15px] leading-[1.5] ${
                    message.hidden
                      ? 'border border-dashed border-wg-border text-[#a8a29e]'
                      : `bg-wg-gray text-wg-text ${message.wide ? 'w-full md:max-w-[680px]' : ''}`
                  }`}
                >
                  {message.hidden && (
                    <img src={eyeOffIcon} alt="" aria-hidden="true" className="size-4 shrink-0" />
                  )}
                  <span>{message.text}</span>
                </div>
                <time className="shrink-0 pb-0.5 text-xs text-[#a8a29e]">{message.time}</time>
              </div>
            ))}
          </div>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex items-center gap-2 border-t border-wg-border px-4 py-4 md:px-5"
          >
            <input
              disabled
              aria-label="응원 메시지"
              placeholder="실시간 채팅 서버 연결 후 메시지를 보낼 수 있어요"
              className="min-w-0 flex-1 rounded-[10px] border border-wg-border bg-wg-paper px-4 py-3 text-sm text-wg-text placeholder:text-[#a8a29e] disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled
              aria-label="메시지 보내기"
              title="실시간 채팅 연결 준비 중"
              className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-wg-primary text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              <img src={sendIcon} alt="" aria-hidden="true" className="size-5" />
            </button>
          </form>
        </section>
      </section>
    </FestivalLayout>
  )
}

export default ChatPage

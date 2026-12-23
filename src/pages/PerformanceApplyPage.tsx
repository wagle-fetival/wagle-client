import BottomNav from '../components/BottomNav'
import FestivalSidebar from '../components/FestivalSidebar'
import Header from '../components/Header'

function PerformanceApplyPage() {
  const fields = ['팀 이름', '대표자', '연락처', '공연 유형', '희망 시간', '공연 인원']
  return (
    <div className="flex min-h-screen flex-col bg-wagle-paper text-wagle-brown">
      <Header active="dongbaek" />
      {/* 좁은 화면에서는 가로 메뉴를 본문 위로 */}
      <div className="flex flex-1 flex-col lg:flex-row">
        <FestivalSidebar active="performance-apply" />
        <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-[5%] py-12 pb-28 lg:px-14">
          <section className="rounded-[20px] bg-wagle-cream px-10 py-8">
            <span className="rounded-full bg-wagle-taupe px-3 py-2 text-sm font-bold text-white">
              소마고 축제
            </span>
            <h1 className="mt-4 text-5xl font-extrabold">공연 신청하기</h1>
            <p className="mt-2 text-xl text-wagle-muted">GSM 축제 - 학교 축제</p>
          </section>
          <p className="mt-10 text-3xl font-extrabold">신청서 작성</p>
          <p className="mt-2 text-sm text-wagle-muted">팀 정보와 필요장비를 작성해주세요</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-[650px_332px]">
            <form
              className="grid grid-cols-2 gap-5 rounded-[20px] bg-white p-10 shadow-card"
              onSubmit={(event) => event.preventDefault()}
            >
              {fields.map((field) => (
                <label key={field} className="text-sm font-bold">
                  {field}
                  <input
                    required
                    className="mt-2 w-full rounded-xl bg-[#fff8ee] px-4 py-4 font-normal"
                  />
                </label>
              ))}
              <label className="col-span-2 text-sm font-bold">
                상세 내용
                <textarea
                  rows={3}
                  className="mt-2 w-full rounded-xl bg-[#fff8ee] px-4 py-3 font-normal"
                />
              </label>
              <div className="col-span-2 flex justify-center gap-3">
                <button type="button" className="rounded-full bg-[#efe8e0] px-8 py-2">
                  임시저장
                </button>
                <button className="rounded-full bg-wagle-brown px-8 py-2 text-white">
                  신청하기
                </button>
              </div>
            </form>
            <aside className="rounded-[20px] bg-white p-8 shadow-card">
              <h2 className="text-2xl font-bold">신청 안내</h2>
              <ol className="mt-8 space-y-6 text-sm text-wagle-muted">
                <li>① 공연 신청 정보를 입력해주세요.</li>
                <li>② 담당자가 신청 내용을 확인합니다.</li>
                <li>③ 승인 결과를 안내해드립니다.</li>
                <li>④ 신청 완료 후 수정할 수 있습니다.</li>
              </ol>
            </aside>
          </div>
        </main>
      </div>
      <BottomNav active="dongbaek" />
    </div>
  )
}

export default PerformanceApplyPage

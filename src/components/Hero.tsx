type HeroProps = {
  title: string // 큰 제목 (예: 공연정보)
  subtitle: string // 제목 아래 작은 설명
  tag?: string // 제목 위 갈색 이름표 (안 적으면 '소마고 축제')
}

// 페이지 위쪽 배너: 이름표 + 제목 + 설명 + 와플 그림
function Hero({ title, subtitle, tag = '소마고 축제' }: HeroProps) {
  return (
    <section className="relative isolate my-7 flex h-[190px] items-center overflow-hidden rounded-[22px] bg-wagle-cream px-6 md:my-[66px] md:h-[220px] md:px-[6%]">
      <span
        aria-hidden="true"
        className="absolute -right-4 top-2 -z-10 rotate-[-18deg] text-[145px] opacity-60 md:right-[7%] md:-top-11 md:text-[245px]"
      >
        🧇
      </span>
      <div>
        <span className="rounded-full bg-wagle-taupe px-4 py-2 text-sm font-bold text-white">
          {tag}
        </span>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-wagle-title md:text-6xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-wagle-muted md:text-lg">{subtitle}</p>
      </div>
    </section>
  )
}

export default Hero

import type { CSSProperties } from 'react'

import type { BracketNode, SportBracket } from '../types/sports'

// 크기(px): 숫자로 위치를 계산해야 해서 여기 모아 둠 (시안 Bracket.html 값)
const BOX_W = 128 // 팀 칸 너비
const BOX_H = 41 // 팀 칸 높이
const COL = BOX_W + 30 // 한 열이 차지하는 가로 폭 (칸 + 칸 사이 30px)
const ELBOW = 15 // 칸에서 선이 꺾이는 곳까지 (칸 사이 30px의 가운데)
const ROW = 82 // 바깥쪽 팀 칸 하나가 차지하는 세로 폭
const CARD_W = 204 // 우승 카드 크기
const CARD_H = 116
const CARD_GAP = 54 // 우승 카드 아래 ~ 결승 칸 위 사이

type Side = 'left' | 'right' // 대진표 왼쪽 반 / 오른쪽 반

// 화면 위치가 정해진 칸
type PlacedNode = {
  id: string // 칸마다 다른 이름 (팀 이름은 겹칠 수 있어서 위치로 만듦)
  team: string | null
  level: number // 결승에 올라간 칸이 0, 바깥쪽으로 갈수록 1, 2, ...
  cy: number // 칸 가운데의 세로 위치
  isWin: boolean // 위 칸으로 올라간 팀인지 (이긴 팀)
  children: PlacedNode[]
}

// 위 칸에 적힌 팀과 같으면 이긴 팀 (위 칸이 아직 null이면 경기 전 → 둘 다 아님)
const isWinner = (team: string | null, winner: string | null) => winner !== null && team === winner

// 몇 열이 필요한지 (팀 칸만 있으면 1열)
const depthOf = (node: BracketNode): number =>
  node.children ? 1 + Math.max(...node.children.map(depthOf)) : 1

// 칸 위치 계산: 바깥쪽 팀 칸은 위에서부터 한 칸씩, 경기 칸은 아래 두 칸의 세로 가운데
// 부전승 팀은 바깥 열이 아니라 자기 단계의 열에 놓임 (시안처럼)
function placeNode(
  node: BracketNode,
  id: string,
  level: number,
  counter: { leaf: number },
): PlacedNode {
  if (!node.children) {
    const cy = counter.leaf * ROW + BOX_H / 2
    counter.leaf += 1
    return { id, team: node.team, level, cy, isWin: false, children: [] }
  }
  const children = node.children.map((child, index) =>
    placeNode(child, `${id}-${index}`, level + 1, counter),
  )
  // 아래 두 칸 중 이 칸으로 올라온 팀 표시
  for (const child of children) child.isWin = isWinner(child.team, node.team)
  return {
    id,
    team: node.team,
    level,
    cy: (children[0].cy + children[1].cy) / 2,
    isWin: false,
    children,
  }
}

// 나무 모양을 한 줄 목록으로 펼치기 (칸을 하나씩 그리기 위해)
const flatten = (node: PlacedNode): PlacedNode[] => [node, ...node.children.flatMap(flatten)]

// 가운데 위 우승 카드: 진한 갈색 + 트로피 + 우승팀 (결승 전이면 '미정')
function ChampionCard({ champion, style }: { champion: string | null; style: CSSProperties }) {
  return (
    <div
      className="absolute flex flex-col items-center justify-center gap-1.25 rounded-lg bg-wg-primary-dark px-3 text-wg-gold"
      style={{ ...style, width: CARD_W, height: CARD_H }}
    >
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0"
      >
        <path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8" />
      </svg>
      <span className="text-[13px] font-bold">우승</span>
      <strong className="max-w-full truncate text-[15px] leading-[1.2] font-bold tracking-[-0.025em] text-white">
        {champion ?? '미정'}
      </strong>
    </div>
  )
}

type BracketProps = {
  bracket: SportBracket
}

// 종목 하나의 대진표 (시안 Bracket.html): 좌우 대칭 토너먼트 + 가운데 위 우승 카드
function Bracket({ bracket }: BracketProps) {
  const { root } = bracket
  const champion = root.team // 결승이 끝났으면 우승팀 이름

  // 경기가 하나도 없는 대진표: 우승 카드만
  if (!root.children) {
    return (
      <section aria-label={`${bracket.sport} 대진표`} className="relative h-29 w-51">
        <ChampionCard champion={champion} style={{ left: 0, top: 0 }} />
      </section>
    )
  }

  // 결승의 두 팀이 각각 왼쪽 반, 오른쪽 반의 꼭대기
  const [leftRoot, rightRoot] = root.children
  const leftCols = depthOf(leftRoot)
  const rightCols = depthOf(rightRoot)
  const halves = [
    ['left', placeNode(leftRoot, 'L', 0, { leaf: 0 })],
    ['right', placeNode(rightRoot, 'R', 0, { leaf: 0 })],
  ] as const
  for (const [, half] of halves) half.isWin = isWinner(half.team, champion)

  // 결승 칸 위에 우승 카드가 들어갈 자리만큼 전체를 아래로 내림
  const finalTop = Math.min(halves[0][1].cy, halves[1][1].cy) - BOX_H / 2
  const offset = Math.max(0, CARD_H + CARD_GAP - finalTop)
  const cardTop = finalTop + offset - CARD_GAP - CARD_H
  const yOf = (node: PlacedNode) => node.cy + offset // 칸 가운데의 실제 세로 위치

  // 칸 왼쪽 위치: 왼쪽 반은 바깥(0열)에서 가운데로, 오른쪽 반은 가운데에서 바깥으로
  const xOf = (side: Side, level: number) =>
    side === 'left' ? (leftCols - 1 - level) * COL : (leftCols + level) * COL
  // 가운데 쪽 가장자리 / 바깥쪽 가장자리 (선이 나가고 들어오는 곳)
  const innerEdge = (side: Side, level: number) =>
    side === 'left' ? xOf(side, level) + BOX_W : xOf(side, level)
  const outerEdge = (side: Side, level: number) =>
    side === 'left' ? xOf(side, level) : xOf(side, level) + BOX_W

  const allNodes = halves.flatMap(([side, half]) => flatten(half).map((node) => ({ side, node })))
  const width = (leftCols + rightCols) * COL - (COL - BOX_W)
  const height = Math.max(...allNodes.map(({ node }) => yOf(node))) + BOX_H / 2
  const centerX = (innerEdge('left', 0) + innerEdge('right', 0)) / 2 // 우승 카드 가운데

  // 연결선: 아래 칸 → (15px) → 꺾여서 위 칸 높이로 → 위 칸까지
  const lines = allNodes.flatMap(({ side, node: parent }) =>
    parent.children.map((child) => {
      const start = innerEdge(side, child.level)
      const middle = start + (side === 'left' ? ELBOW : -ELBOW)
      return {
        key: child.id,
        d: `M${start} ${yOf(child)}H${middle}V${yOf(parent)}H${outerEdge(side, parent.level)}`,
        isWin: child.isWin,
      }
    }),
  )
  // 결승 두 칸 → 가운데에서 위로 → 우승 카드 아래
  for (const [side, half] of halves) {
    lines.push({
      key: `${half.id}-final`,
      d: `M${innerEdge(side, 0)} ${yOf(half)}H${centerX}V${cardTop + CARD_H}`,
      isWin: half.isWin,
    })
  }
  // 진 쪽 선을 먼저, 이긴 쪽 선을 나중에 그려서 겹치는 부분이 갈색으로 보이게
  lines.sort((a, b) => Number(a.isWin) - Number(b.isWin))

  return (
    // 좁은 화면에서는 옆으로 밀어서 봄
    <section aria-label={`${bracket.sport} 대진표`} className="overflow-x-auto pb-1.75">
      <div className="relative" style={{ width, height }}>
        {/* 연결선: 칸 뒤에 SVG로 한 번에 그림 (3px, 이긴 쪽 갈색 / 진 쪽 연한 색) */}
        <svg
          aria-hidden="true"
          width={width}
          height={height}
          className="absolute inset-0 fill-none"
          strokeWidth={3}
        >
          {lines.map((line) => (
            <path
              key={line.key}
              d={line.d}
              className={line.isWin ? 'stroke-wg-primary' : 'stroke-wg-outline-active'}
            />
          ))}
        </svg>

        <ChampionCard champion={champion} style={{ left: centerX - CARD_W / 2, top: cardTop }} />

        {/* 팀 칸: 이긴 팀은 굵은 글자 + 갈색 테두리, 이름이 길면 …로 줄이고 마우스를 올리면 전체 이름 */}
        {allNodes.map(({ side, node }) => (
          <div
            key={node.id}
            title={node.team ?? '미정'}
            className={`absolute flex items-center justify-center rounded-wg-badge bg-white px-2 text-sm ${node.isWin ? 'border-[1.5px] border-wg-primary font-bold text-wg-text' : 'border border-wg-border font-medium text-wg-sub'}`}
            style={{
              left: xOf(side, node.level),
              top: yOf(node) - BOX_H / 2,
              width: BOX_W,
              height: BOX_H,
            }}
          >
            <span className="truncate">{node.team ?? '미정'}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Bracket

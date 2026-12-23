import type { BracketNode, SportBracket } from '../types/sports'

// 크기(px): 숫자로 위치를 계산해야 해서 여기 모아 둠
const SLOT = 100 // 맨 아래 팀 칸 하나가 차지하는 가로 폭
const BOX_W = 92 // 칸 너비
const BOX_H = 36 // 칸 높이
const ROW_H = 80 // 줄과 줄 사이 간격
const TOP = 28 // 맨 위 왕관 자리
const RADIUS = 10 // 선이 꺾이는 곳의 둥글기

// 화면 위치가 정해진 칸
type PlacedNode = {
  id: string // 칸마다 다른 이름 (팀 이름은 겹칠 수 있어서 위치로 만듦)
  team: string | null
  x: number // 칸 가운데의 가로 위치
  row: number // 아래에서 몇 번째 줄인지 (팀 칸 0, 그 위 경기 1, ...)
  children: PlacedNode[]
}

// 칸 위치 계산: 맨 아래 팀 칸은 왼쪽부터 한 칸씩, 경기 칸은 아래 두 칸의 가운데
// 부전승 팀도 맨 아래 줄(row 0)에 놓여서, 위 칸과 긴 선으로 이어짐
function placeNode(node: BracketNode, id: string, counter: { leaf: number }): PlacedNode {
  if (!node.children) {
    const x = (counter.leaf + 0.5) * SLOT
    counter.leaf += 1
    return { id, team: node.team, x, row: 0, children: [] }
  }
  const [left, right] = node.children.map((child, index) =>
    placeNode(child, `${id}-${index}`, counter),
  )
  return {
    id,
    team: node.team,
    x: (left.x + right.x) / 2,
    row: Math.max(left.row, right.row) + 1,
    children: [left, right],
  }
}

// 나무 모양을 한 줄 목록으로 펼치기 (칸을 하나씩 그리기 위해)
const flatten = (node: PlacedNode): PlacedNode[] => [node, ...node.children.flatMap(flatten)]

// 맨 위 우승팀 위에 올리는 왕관
function Crown() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 16"
      className="absolute h-4 w-6 -translate-x-1/2 fill-none stroke-ink"
      strokeWidth={1.5}
      strokeLinejoin="round"
      style={{ top: 4 }}
    >
      <path d="M2 14 4 4l5 5 3-7 3 7 5-5 2 10Z" />
    </svg>
  )
}

type BracketProps = {
  bracket: SportBracket
}

// 종목 하나의 대진표: 왼쪽 위 종목 태그 + 토너먼트 나무
function Bracket({ bracket }: BracketProps) {
  const counter = { leaf: 0 } // 맨 아래 팀 칸을 몇 개 놓았는지
  const root = placeNode(bracket.root, 'root', counter)
  const nodes = flatten(root)

  const width = counter.leaf * SLOT
  const height = TOP + root.row * ROW_H + BOX_H
  const topOf = (row: number) => TOP + (root.row - row) * ROW_H // 줄 번호 → 칸의 위쪽 위치

  // 위 칸 아래에서 내려와 옆으로 간 뒤, 둥글게 꺾여 아래 칸 위까지 가는 선
  const linePath = (parent: PlacedNode, child: PlacedNode) => {
    const start = topOf(parent.row) + BOX_H
    const middle = start + (ROW_H - BOX_H) / 2
    const side = child.x < parent.x ? -1 : 1 // 아래 칸이 왼쪽이면 -1, 오른쪽이면 1
    return `M${parent.x} ${start}V${middle}H${child.x - side * RADIUS}Q${child.x} ${middle} ${child.x} ${middle + RADIUS}V${topOf(child.row)}`
  }

  const champion = bracket.root.team // 결승이 끝났으면 우승팀 이름

  return (
    <section aria-label={`${bracket.sport} 대진표`} className="relative">
      <h3 className="absolute top-0 left-0 rounded-full bg-wagle-brown-dark px-8 py-0.5 text-sm font-bold text-white">
        {bracket.sport}
      </h3>
      {champion && <p className="sr-only">우승: {champion}</p>}

      {/* 좁은 화면에서는 대진표를 옆으로 밀어서 봄 (pt-8: 종목 태그와 겹치지 않게) */}
      <div className="overflow-x-auto pt-8 md:pt-0">
        <div className="relative mx-auto" style={{ width, height }}>
          {/* 연결선: 칸 뒤에 SVG로 한 번에 그림 */}
          <svg
            aria-hidden="true"
            width={width}
            height={height}
            className="absolute inset-0 fill-none stroke-wagle-stone"
            strokeWidth={2}
          >
            {nodes.flatMap((parent) =>
              parent.children.map((child) => <path key={child.id} d={linePath(parent, child)} />),
            )}
          </svg>

          {champion && (
            <div className="absolute" style={{ left: root.x, top: 0 }}>
              <Crown />
            </div>
          )}

          {/* 칸: 팀 이름이 길면 …로 줄이고, 마우스를 올리면 전체 이름이 보임 */}
          {nodes.map((node) => (
            <div
              key={node.id}
              title={node.team ?? '미정'}
              className={`absolute flex items-center justify-center truncate rounded-lg border border-wagle-stone bg-cream px-1 text-sm font-bold shadow-sm ${node.team ? 'text-wagle-brown-dark' : 'text-wagle-muted'}`}
              style={{
                left: node.x - BOX_W / 2,
                top: topOf(node.row),
                width: BOX_W,
                height: BOX_H,
              }}
            >
              {node.team ?? '미정'}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Bracket

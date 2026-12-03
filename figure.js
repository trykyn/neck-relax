// 도구 위치 그림. 누운 옆모습(lie) · 앉은 앞모습(sit) 두 가지.
// 선 그림 + 닿는 부위만 강조색. viewBox 0 0 340 170, 바닥 y = 152.

const FLOOR = 152;
// 목 뒤 곡선 (뒤통수 아래 → 어깨): 2차 베지어
const NB = [[98, 137], [126, 124], [158, 147]];
const bez = (t) => {
  const [a, b, c] = NB, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
};
// 목뼈 1~7번 위치 (곡선에서 몸 안쪽으로 6px)
const VPOS = Array.from({ length: 7 }, (_, i) => { const [x, y] = bez(0.1 + i * 0.13); return [x, y - 6]; });

const f1 = (n) => n.toFixed(1);

function waveSvg(x) {
  // 바닥에 놓인 물결 베개: 위가 물결
  const w = 30, top = 133;
  let d = `M${x - w},${FLOOR}L${x - w},${top + 4}`;
  const n = 4, step = (2 * w) / n;
  for (let i = 0; i < n; i++) {
    const x0 = x - w + i * step;
    d += `Q${f1(x0 + step / 2)},${top - 4} ${f1(x0 + step)},${top + 4}`;
  }
  d += `L${x + w},${FLOOR}Z`;
  return `<path class="tool" d="${d}"/>`;
}
function danaSvg(x, y) {
  // 다나손: 손에 쥐는 몸통 + 위쪽 돌기 세 개
  const top = y + 4;
  return `<path class="tool" d="M${f1(x - 9)},${FLOOR}L${f1(x - 7)},${f1(top + 5)}Q${f1(x)},${f1(top - 1)} ${f1(x + 7)},${f1(top + 5)}L${f1(x + 9)},${FLOOR}Z"/>`
    + [-5, 0, 5].map(dx => `<circle class="tool" cx="${f1(x + dx)}" cy="${f1(top + 2 - (dx ? 0 : 1.5))}" r="2.6"/>`).join('');
}
function dokeSvg(x, y, up) {
  // 도깨비손: 도자기 몸통 + 돌기 여섯 개 (옆에서 보면 세 개). y = 바닥면
  // up: 돌기가 위(누워서 등 밑에 둘 때) / 아니면 아래(어깨 위에 올릴 때)
  const s = up ? -1 : 1;
  return `<path class="tool" d="M${x - 15},${y}Q${x},${y + s * 13} ${x + 15},${y}Z"/>`
    + [-7, 0, 7].map(dx => `<circle class="tool" cx="${x + dx}" cy="${f1(y + s * (dx ? 7.5 : 9))}" r="2.8"/>`).join('');
}

function lieFigure(zone, tool, vert) {
  const z = {
    occ: '<ellipse class="zone" cx="92" cy="129" rx="17" ry="11" transform="rotate(-25 92 129)"/>',
    neck: `<path class="zone-l" d="M${NB[0].join(',')}Q${NB[1].join(',')} ${NB[2].join(',')}"/>`,
    ct: '<ellipse class="zone" cx="160" cy="141" rx="15" ry="8"/>',
    scap: '<ellipse class="zone" cx="204" cy="143" rx="28" ry="7"/>',
    none: '',
  }[zone] || '';
  let t = '';
  if (tool === 'wave') t = waveSvg(112);
  if (tool === 'combo') {
    if (zone === 'ct') t = waveSvg(118) + danaSvg(151, 137);
    else t = waveSvg(124) + danaSvg(100, 129);
  }
  if (tool === 'dana') { const v = VPOS[vert ?? 0]; t = danaSvg(v[0], v[1] + 6); }
  if (tool === 'doke') t = waveSvg(104) + dokeSvg(204, FLOOR, true);
  const verts = VPOS.map((p, i) => `<circle class="${i === vert ? 'v on' : 'v'}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${i === vert ? 3.4 : 2.2}"/>`).join('');
  // 몸: 머리(옆모습, 얼굴은 위) · 목 · 몸통 · 팔
  const headY = 0;
  return `
    <line class="floor" x1="8" y1="${FLOOR}" x2="332" y2="${FLOOR}"/>
    ${t}
    <g transform="translate(0 ${headY})">
      <path class="body" d="M62,66 C42,67 30,84 30,104 C30,127 48,143 72,143 C86,143 96,139 100,135"/>
      <path class="body" d="M62,66 C68,66 72,64 75,60 Q78,54 81,57 L83,63 Q86,64 88,64 Q90,64 90,66 Q93,67 94,66 Q98,68 100,73 C102,79 103,85 103,90"/>
      <path class="thin" d="M66,73 q4,2 8,0"/><path class="thin" d="M42,80 C34,94 35,118 50,133"/>
      <path class="thin" d="M78,110 c-4,0 -7,-3 -7,-7 c0,-4 3,-7 6,-7"/>
      ${z}
      <path class="body" d="M103,90 C118,95 136,96 152,97"/>
      <path class="body" d="M${NB[0].join(',')}Q${NB[1].join(',')} ${NB[2].join(',')}L330,${FLOOR - 4}"/>
      ${verts}
    </g>
    <path class="body" d="M152,97 C168,92 186,90 204,94 C236,100 280,100 330,104"/>
    <path class="thin" d="M176,116 C214,124 262,126 304,126"/>`;
}

function sitFigure(side) {
  // 앞모습, 한쪽 어깨 위에 도깨비손, 반대 손이 누름.
  // 마주 보는 그림이라 내 왼쪽 어깨는 화면 오른쪽 → 'L'일 때 좌우 반전
  const g = `
    <path class="body" d="M150,68 C150,40 190,40 190,68 C190,84 180,94 170,94 C160,94 150,84 150,68Z"/>
    <path class="body" d="M162,93 L162,104 M178,93 L178,104"/>
    <path class="body" d="M60,170 C64,132 84,118 118,112 C138,109 154,106 162,104 M280,170 C276,132 256,118 222,112 C202,109 186,106 178,104"/>
    <ellipse class="zone" cx="120" cy="114" rx="22" ry="8" transform="rotate(-8 120 114)"/>
    ${dokeSvg(120, 98, false)}
    <path class="body" d="M226,116 C218,146 196,152 176,138 C162,128 144,108 132,99"/>
    <ellipse class="hand" cx="125" cy="94" rx="10" ry="6.5" transform="rotate(-15 125 94)"/>
    <line class="floor" x1="8" y1="${FLOOR + 17}" x2="332" y2="${FLOOR + 17}"/>`;
  return side === 'L' ? `<g transform="translate(340 0) scale(-1 1)">${g}</g>` : g;
}

function figureSvg(step, opt = {}) {
  const inner = step.pose === 'sit'
    ? (step.zone === 'none' ? sitPlain() : sitFigure(opt.side || 'L'))
    : lieFigure(step.zone, step.tool, step.march ? (opt.vert ?? 0) : null);
  const vb = step.pose === 'sit' ? '0 30 340 140' : '0 44 340 114';
  return `<svg class="fig" viewBox="${vb}" role="img" aria-label="${step.title} 자세 그림">${inner}</svg>`;
}
function sitPlain() {
  return `
    <path class="body" d="M150,68 C150,40 190,40 190,68 C190,84 180,94 170,94 C160,94 150,84 150,68Z"/>
    <path class="body" d="M162,93 L162,104 M178,93 L178,104"/>
    <path class="body" d="M60,170 C64,132 84,118 118,112 C138,109 154,106 162,104 M280,170 C276,132 256,118 222,112 C202,109 186,106 178,104"/>
    <ellipse class="zone" cx="170" cy="100" rx="40" ry="10"/>`;
}

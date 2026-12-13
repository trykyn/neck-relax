// 자세 그림. 누운 옆모습(머리 왼쪽, 얼굴 위, 무릎 세움) · 앉은 앞모습.
// 누운 그림은 도구 높이에 맞춰 몸을 실제처럼 움직임:
//   목·뒤통수 밑 도구 → 머리+목을 목 아래(피벗)에서 들어 올림 (목이 살짝 굽음)
//   등 밑 도구     → 엉덩이를 피벗으로 상체를 들고, 머리는 바닥/수건/베개에 닿을 때까지 뒤로 내림
// 좌표: viewBox 기준 360 x 160, 바닥 y = 140. 단위 1 ≈ 0.3 cm.

const FLOOR = 140;
const f1 = n => (Math.round(n * 10) / 10).toString();
const rot = (p, c, deg) => { const a = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
const cub = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
const quad = (p0, p1, p2, t) => { const u = 1 - t; return [0, 1].map(k => u * u * p0[k] + 2 * u * t * p1[k] + t * t * p2[k]); };

// ── 몸 모양 (기본: 바닥에 그냥 누운 자세)
const NECK_PIVOT = [129, 118];   // 머리를 들 때 도는 점 (목 아래쪽 가운데)
// 몸(상체·팔·다리)은 목 아래 바닥점(131, 139)을 기준으로 BS배 — 얼굴에 비해 몸이 커 보이지 않게
const BS = 0.86, BO = [131, 139];
const bsP = p => [BO[0] + BS * (p[0] - BO[0]), BO[1] + BS * (p[1] - BO[1])];
const BST = `translate(${f1(BO[0] * (1 - BS))} ${f1(BO[1] * (1 - BS))}) scale(${BS})`;
const HIP_PIVOT = bsP([250, 138]);    // 상체를 들 때 도는 점 (엉덩이)
// 뒤통수 → 얼굴 → 목 앞 (얼굴은 위를 봄)
const HEAD_D = 'M74,132 C62,141 36,141 24,126 C12,111 13,88 30,75 C40,67 52,64 62,64 C66,64 69,65 71,66 C74,62 76,58 78,56 Q82,53 83,58 L83,62 Q85,63 87,63 Q90,62 91,65 Q93,66 92,68 Q94,69 94,71 Q95,73 98,73 Q103,73 104,78 C105,84 106,88 110,91 C118,95 124,97 131,99';
const NECK_BACK = [[74, 132], [96, 118], [112, 128]];     // 목 뒤 곡선 (2차) 1
const NECK_BACK2 = [[112, 128], [120, 134], [131, 139]];  // 2
const HEAD_FILL = HEAD_D + ' L131,139 Q120,134 112,128 Q96,118 74,132Z';
const HEAD_LINE = HEAD_D + ' M131,139 Q120,134 112,128 Q96,118 74,132';
const SKULL = [...cub([74, 132], [62, 141], [36, 141], [24, 126], 10), ...cub([24, 126], [12, 111], [13, 88], [30, 75], 6)];
const HAIRLINE = [80, 128];
const HS = 1, HC = [128, 120];
const hs = p => [HC[0] + HS * (p[0] - HC[0]), HC[1] + HS * (p[1] - HC[1])];
const HEAD_T = `translate(${HC[0] * (1 - HS)} ${HC[1] * (1 - HS)}) scale(${HS})`;  // 머리카락 경계 (뒤통수 아래 오목한 곳)
// 목뼈 1~7번 (목 뒤 곡선에서 몸 안쪽으로)
const VPOS = (() => {
  const pts = [0.3, 0.52, 0.72, 0.9].map(t => quad(...NECK_BACK, t)).concat([0.25, 0.55, 0.85].map(t => quad(...NECK_BACK2, t)));
  return pts.map(([x, y]) => [x - 2.5, y - 6.5]);
})();
const TORSO_FILL = 'M131,102 C152,95 180,93 202,99 C216,103 228,109 242,115 C252,119 256,128 252,135 C250,139 244,140 238,140 L131,136Z';
const TORSO_LINE = 'M131,102 C152,95 180,93 202,99 C216,103 228,109 242,115 M252,124 C255,130 251,138 244,140 L131,136.5';
const BACK_PT = x => bsP([x, 139.2]);

const limb = (d, w) => `<path class="lo" d="${d}" stroke-width="${w + 3}"/><path class="li" d="${d}" stroke-width="${w}"/>`;
const ARM_SIDE = limb('M142,114 L184,131 L224,132', 8) + '<ellipse class="li-f" cx="229" cy="131.5" rx="5.5" ry="4"/>';
const ARM_CROSS = limb('M140,110 L164,82 L136,96', 8) + '<ellipse class="li-f" cx="133" cy="98" rx="5" ry="4"/>';
const LEG = limb('M244,124 L292,82 L320,128', 18) + '<path class="lo" d="M316,134 L344,138" stroke-width="10"/><path class="li" d="M316,134 L344,138" stroke-width="7"/>';

// ── 도구: 몸과 직각(가로)으로 놓아서 옆에서는 단면이 보임. top = 몸에 닿는 높이. 단위 1 ≈ 0.3 cm (공식 크기 기준)
const DEPTH = [7, -5];
// 웨이브 베개 스페셜 8구: 폭 13.5 · 높이 6.2 cm 아치 (편백 나이테)
function toolWave(x, top) {
  const h = FLOOR - top, w = h * 1.09, d = DEPTH;
  const arch = (cx, by, k) => `M${f1(cx - w * k)},${f1(by)} C${f1(cx - w * k)},${f1(by - h * k * 1.3)} ${f1(cx + w * k)},${f1(by - h * k * 1.3)} ${f1(cx + w * k)},${f1(by)}`;
  return `<g class="tl"><path class="tool back" d="${arch(x + d[0], FLOOR + d[1], 1)} L${f1(x + w)},${FLOOR}Z"/>`
    + `<path class="tool" d="${arch(x, FLOOR, 1)}Z"/><path class="tool-in" d="${arch(x, FLOOR, 0.62)} M${f1(x - w * 0.3)},${FLOOR} ${arch(x, FLOOR, 0.3).slice(1)}"/></g>`;
}
// 웨이브 스틱 8구: 볼 지름 6.3 cm (끝에서 보면 동그라미, 뒤로 볼이 이어짐)
function toolStick(x, top) {
  const r = (FLOOR - top) / 2, cy = top + r;
  return `<g class="tl"><circle class="tool back" cx="${f1(x + DEPTH[0])}" cy="${f1(cy + DEPTH[1])}" r="${f1(r)}"/>`
    + `<circle class="tool" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r)}"/><circle class="tool-in" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r * 0.55)}"/></g>`;
}
// 다나손: 옆 단면 — 넓은 받침(폭 11.5 cm) 위로 손가락 돌기(높이 8.5 cm). 돌기 둘이 앞뒤로 겹쳐 보임
function toolDana(x, top) {
  const b = FLOOR, t = top - 1;
  const body = (cx, by) => `M${f1(cx - 19)},${f1(by)} L${f1(cx - 19)},${f1(by - 2.6)} Q${f1(cx - 11)},${f1(by - 4)} ${f1(cx - 8)},${f1(by - 10)} C${f1(cx - 6.5)},${f1(t + (by - b) + 9)} ${f1(cx - 6)},${f1(t + (by - b))} ${f1(cx)},${f1(t + (by - b))} C${f1(cx + 6)},${f1(t + (by - b))} ${f1(cx + 6.5)},${f1(t + (by - b) + 9)} ${f1(cx + 8)},${f1(by - 10)} Q${f1(cx + 11)},${f1(by - 4)} ${f1(cx + 19)},${f1(by - 2.6)} L${f1(cx + 19)},${f1(by)}Z`;
  return `<g class="tl"><path class="tool back" d="${body(x + 4, b - 3)}"/><path class="tool" d="${body(x, b)}"/><path class="tool-in" d="M${f1(x - 18)},${f1(b - 2.6)} L${f1(x + 18)},${f1(b - 2.6)}"/></g>`;
}
// 도깨비손: 옆 단면 — 둥근 도자기 몸통(6 cm) 위로 손가락 돌기(3 cm)가 V자로
function toolDoke(x, top) {
  const b = FLOOR, bt = top + 9;
  const nub = (deg) => `<rect class="tool" x="${f1(x - 3.4)}" y="${f1(top)}" width="6.8" height="14" rx="3.4" transform="rotate(${deg} ${f1(x)} ${f1(bt + 3)})"/>`;
  return `<g class="tl">${nub(-34)}${nub(34)}<path class="tool" d="M${f1(x - 11)},${b} C${f1(x - 14)},${f1(b - 9)} ${f1(x - 10)},${f1(bt)} ${f1(x)},${f1(bt)} C${f1(x + 10)},${f1(bt)} ${f1(x + 14)},${f1(b - 9)} ${f1(x + 11)},${b}Z"/></g>`;
}
function toolTowel(x, top) {
  const r = (FLOOR - top) / 2, cy = top + r;
  return `<g class="tl"><circle class="tool towel" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r)}"/><path class="tool-in" d="M${f1(x)},${f1(cy)} a${f1(r * 0.3)},${f1(r * 0.3)} 0 1 1 ${f1(r * 0.3)},${f1(r * 0.3)} a${f1(r * 0.6)},${f1(r * 0.6)} 0 1 1 ${f1(-r * 0.9)},${f1(-r * 0.5)}"/></g>`;
}
// 몸에 닿는 높이 (돌기는 살에 조금 묻힘)
const H = { wave: 20.5, stick: 21, dana: 26, doke: 27, dokeBack: 24, towel: 12, towelHead: 13, towelHigh: 20 };
const TOOL_NAME = { wave: '웨이브 베개', stick: '웨이브 스틱', dana: '다나손', doke: '도깨비손', towel: '수건' };
const drawTool = (t, x, top) => t === 'wave' ? toolWave(x, top) : t === 'stick' ? toolStick(x, top) : t === 'dana' ? toolDana(x, top) : t === 'doke' ? toolDoke(x, top) : toolTowel(x, top);
const label = (x, text) => `<text class="lbl" x="${f1(x)}" y="${FLOOR + 13}">${text}</text><line class="lbl-l" x1="${f1(x)}" y1="${FLOOR + 2}" x2="${f1(x)}" y2="${FLOOR + 5}"/>`;

// ── 장면 계산: 상체 각도(a1) · 머리 각도(a2)
function pose(a1, a2) {
  const head = p => rot(rot(hs(p), NECK_PIVOT, a2), HIP_PIVOT, a1);
  const body = p => rot(p, HIP_PIVOT, a1);
  return { a1, a2, head, body };
}
// 점 p(머리 쪽이면 head 변환)가 높이 top 에 닿는 각도 찾기
function solve(fn, target, lo, hi) {
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (fn(m) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const skullLow = P => Math.max(...SKULL.map(p => P.head(p)[1]));

// 단계별 배치: 단계의 pos[o.vert] → { head:{pt, tool, vi} | body:{x, tool}, support, lbl }
function sceneOf(step, o) {
  const list = step.pos || [];
  const p = list[Math.min(o.vert || 0, list.length - 1)];
  if (!p) return {};
  const tool = step.tools[0] || 'towel';
  const have = new Set(o.have || []);
  const support = p.support === 'head' ? (have.has('wave') ? 'wave' : 'towelHead') : (p.support || null);
  const lbl = list.length > 1 ? p.lbl : '';
  if (p.pt != null) return { head: { pt: p.pt === 'hair' ? HAIRLINE : VPOS[p.pt], vi: p.pt === 'hair' ? -1 : p.pt, tool }, support, lbl };
  return { body: { x: p.body, tool }, support, lbl };
}

function lieFigure(step, o) {
  const sc = sceneOf(step, o);
  const th = sc.body ? (sc.body.tool === 'doke' ? H.dokeBack : H[sc.body.tool]) : sc.head ? H[sc.head.tool] : 0;
  let a1 = 0, a2 = 0;
  // 1) 등 밑 도구: 엉덩이를 축으로 상체를 들어 도구 높이에 닿게
  if (sc.body) a1 = solve(a => rot(BACK_PT(sc.body.x), HIP_PIVOT, a)[1], FLOOR - th, 0, 25);
  // 2) 머리: 뒤통수 바로 밑 도구는 머리를 들고, 목 가운데~아래 도구는 목·등이 들리고 머리는 받침(바닥·수건)까지 뒤로 내려감
  const low = sc.head && hs(sc.head.pt)[0] > 104;
  if (sc.head && !low) a2 = solve(a => pose(a1, a).head(sc.head.pt)[1], FLOOR - th, 0, 35);
  else {
    // 목·등을 도구 높이까지 들고 → 머리를 받침까지 내리고 → 다시 맞추기 (몇 번 반복하면 둘 다 맞음)
    const sup = sc.support ? H[sc.support] : 0;
    for (let k = 0; k < (low ? 6 : 1); k++) {
      if (low) a1 = solve(a => pose(a, a2).head(sc.head.pt)[1], FLOOR - th, 0, 25);
      a2 = solve(a => skullLow(pose(a1, a)), FLOOR - sup, -30, 30);
    }
  }
  const P = pose(a1, a2);
  const hT = `rotate(${f1(a1)} ${HIP_PIVOT}) rotate(${f1(a2)} ${NECK_PIVOT})`, bT = `rotate(${f1(a1)} ${HIP_PIVOT})`;

  // 도구 · 받침
  let tools = '', labels = '', at = null;
  if (sc.head) { at = P.head(sc.head.pt); tools += drawTool(sc.head.tool, at[0], FLOOR - th); labels += label(at[0], TOOL_NAME[sc.head.tool]); }
  if (sc.body) { at = P.body(BACK_PT(sc.body.x)); tools += drawTool(sc.body.tool, at[0], FLOOR - th); labels += label(at[0], TOOL_NAME[sc.body.tool]); }
  if (sc.support) {
    const lowPt = SKULL.map(P.head).reduce((m, q) => q[1] > m[1] ? q : m);
    tools += sc.support === 'wave' ? toolWave(lowPt[0], FLOOR - H.wave) : toolTowel(lowPt[0], FLOOR - H[sc.support]);
    labels += label(lowPt[0], TOOL_NAME[sc.support === 'wave' ? 'wave' : 'towel']);
  }

  // 닿는 곳 강조 · 목뼈
  const vi = sc.head ? sc.head.vi : -1;
  const hz = !sc.head ? '' : vi < 0
    ? `<ellipse class="zone" cx="${HAIRLINE[0] - 4}" cy="${HAIRLINE[1] + 2}" rx="15" ry="9" transform="rotate(-20 ${HAIRLINE[0] - 4} ${HAIRLINE[1] + 2})"/>`
    : `<circle class="zone" cx="${f1(VPOS[vi][0] + 1)}" cy="${f1(VPOS[vi][1] + 4)}" r="8"/>`;
  const bz = !sc.body ? '' : `<ellipse class="zone" cx="${sc.body.x}" cy="135" rx="${sc.body.x < 135 ? 12 : 22}" ry="6.5"/>`;
  const showSpine = !!sc.head || !!(sc.body && sc.body.x < 135);
  const verts = !showSpine ? '' : VPOS.map((p, i) => { const q = VPOS[Math.min(6, i + 1)], r0 = VPOS[Math.max(0, i - 1)], ang = Math.atan2(q[1] - r0[1], q[0] - r0[0]) * 180 / Math.PI; return `<rect class="v${i === vi ? ' on' : ''}" x="${f1(p[0] - 3.4)}" y="${f1(p[1] - 2.6)}" width="6.8" height="5.2" rx="1.6" transform="rotate(${f1(ang)} ${f1(p[0])} ${f1(p[1])})"/>`; }).join('');
  const plab = sc.lbl && at ? `<text class="vl" x="${f1(at[0] + 3)}" y="${f1(at[1] - (sc.body ? 22 : 16))}">${sc.lbl}</text>` : '';

  return `
    <line class="floor" x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}"/>
    ${tools}
    <g transform="${BST}">${LEG}</g>
    <g transform="${bT}"><g transform="${BST}">
      <path class="fill" d="${TORSO_FILL}"/><path class="body" d="${TORSO_LINE}"/>
      ${bz}
      ${step.arms === 'cross' ? ARM_CROSS : ARM_SIDE}
    </g></g>
    <g transform="${hT} ${HEAD_T}">
      <path class="fill" d="${HEAD_FILL}"/>
      <path class="hair" d="M30,75 C20,84 15,98 17,112 C19,124 28,134 42,139 C30,128 25,114 27,100 C28,90 31,82 36,76Z"/>
      <path class="body" d="${HEAD_LINE}"/>
      <path class="thin" d="M66,70 q4,2.4 8,0"/>
      <path class="thin" d="M55,96 c-6,0 -8,5 -8,9 c0,5 3,8 7,8 c3,0 4,-3 3,-5"/>
      ${hz}${verts}
    </g>
    ${plab}
    ${labels}`;
}

// ── 앉은 앞모습 (마주 봄). side 'R' = 오른쪽 (화면 왼쪽), 'L' = 왼쪽 (좌우 반전)
// 손에 든 도구 앞모습. 다나손: 받침 20.5 cm 위로 손가락 돌기 둘 (높이 8.5 cm) · 도깨비손: 17 cm 몸통 위 돌기
function danaFront(cx, cy, deg, k = 0.9) {
  return `<g class="tl" transform="translate(${cx} ${cy}) rotate(${deg}) scale(${k})">
    <path class="tool" d="M-20,-4 C-14,-8 -13,-12 -13,-16 C-14,-25 -5,-27 -4.5,-19 Q-3,-14.5 0,-14.5 Q3,-14.5 4.5,-19 C5,-27 14,-25 13,-16 C13,-12 14,-8 20,-4Z"/>
    <path class="tool" d="M-30,0 Q-31,-4.5 -23,-5 L23,-5 Q31,-4.5 30,0Z"/></g>`;
}
function dokeFront(cx, cy, deg, k = 0.9) {
  const nub = x => `<rect class="tool" x="${x - 3.2}" y="-27" width="6.4" height="13" rx="3.2"/>`;
  return `<g class="tl" transform="translate(${cx} ${cy}) rotate(${deg}) scale(${k})">${nub(-12)}${nub(0)}${nub(12)}
    <path class="tool" d="M-25,0 C-28,-9 -24,-18 -15,-17 C-8,-19.5 8,-19.5 15,-17 C24,-18 28,-9 25,0Z"/></g>`;
}
const hand = (x, y, r = 0) => `<ellipse class="li-f" cx="${x}" cy="${y}" rx="7.5" ry="6.5" transform="rotate(${r} ${x} ${y})"/>`;

// 머리는 목 아래(180, 98)를 기준으로 HK배. 머리에 붙는 것(손에 든 도구·손·강조)은 HG 안에, 팔 끝은 hp 로 맞춤.
// 어깨 너비는 머리 폭의 약 3배 (실제 비율에 가깝게)
const HK = 1.2, hp = (x, y) => [f1(180 + (x - 180) * HK), f1(98 + (y - 98) * HK)].join(',');
const HG = c => `<g transform="translate(${f1(180 * (1 - HK))} ${f1(98 * (1 - HK))}) scale(${HK})">${c}</g>`;
const SL = '124,124', SR = '236,124';
const arm = (s, e, h, w = 13) => limb(`M${s} L${e} L${hp(...h)}`, w);

function sitFigure(step, o) {
  const kind = step.sit || 'none', tool = step.tools[0], vi = o.vert || 0;
  const held = (cx, cy, deg) => tool === 'dana' ? danaFront(cx, cy, deg) : tool === 'doke' ? dokeFront(cx, cy, deg) : '';
  const tilt = kind === 'collar' ? 9 : 0;
  const shoulders = `<path class="fill" d="M98,172 C99,142 106,127 128,121 C148,116 160,110 167,98 L193,98 C200,110 212,116 232,121 C254,127 261,142 262,172Z"/>
    <path class="body" d="M98,172 C99,142 106,127 128,121 C148,116 160,110 167,98 M262,172 C261,142 254,127 232,121 C212,116 200,110 193,98"/>
    <path class="thin" d="M142,129 Q157,132 172,128 M218,129 Q203,132 188,128"/>`;
  const head = `<g transform="rotate(${tilt} 180 98) translate(${f1(180 * (1 - HK))} ${f1(98 * (1 - HK))}) scale(${HK})">
    <path class="fill" d="M169,76 L169,100 L191,100 L191,76Z"/><path class="body" d="M169,74 L168.5,99 M191,74 L191.5,99"/>
    <ellipse class="fill" cx="180" cy="50" rx="22" ry="27"/><ellipse class="body" cx="180" cy="50" rx="22" ry="27"/>
    <path class="hair" d="M158,52 C155,26 168,20 180,20 C194,20 206,27 202,54 C199,40 188,34 180,34 C170,34 161,40 158,52Z"/>
    <path class="thin" d="M170,52 q3,1.6 6,0 M184,52 q3,1.6 6,0 M176,66 q4,2 8,0"/>
    <path class="body" d="M158,50 c-4,0 -5,8 -1,10 M202,50 c4,0 5,8 1,10"/></g>`;
  const nearArm = limb('M114,128 L110,172', 14), farArm = limb('M246,128 L250,172', 14);
  let back = '', zone = '', front = '', lbl = '';
  if (kind === 'scalp') {
    if (vi === 0) { // 정수리: 돌기를 아래로, 양손으로 받침을 잡음
      zone = HG('<ellipse class="zone" cx="180" cy="27" rx="17" ry="6"/>');
      front = tool
        ? arm(SL, '84,70', [146, 6]) + arm(SR, '276,70', [214, 6]) + HG(held(180, 0, 180) + hand(146, 6, -30) + hand(214, 6, 30))
        : arm(SL, '84,70', [166, 24]) + arm(SR, '276,70', [194, 24]) + HG(hand(168, 24, -20) + hand(192, 24, 20));
      lbl = '정수리';
    } else if (vi === 1) { // 옆머리: 화면 왼쪽 관자놀이
      zone = HG('<ellipse class="zone" cx="161" cy="40" rx="6" ry="12"/>');
      front = tool
        ? arm(SL, '80,100', [126, 50]) + farArm + HG(held(134, 40, 90) + hand(126, 50, 60))
        : arm(SL, '80,100', [152, 40]) + farArm + HG(hand(154, 40, 70));
      lbl = o.side === 'L' ? '왼쪽 옆머리' : '오른쪽 옆머리';
    } else { // 뒤통수: 도구는 머리 뒤 (받침 양끝만 보이고, 가려진 곳은 점선), 팔꿈치를 옆으로
      const plate = tool === 'doke' ? 'x="155" y="46" width="50" height="22" rx="10"' : 'x="150" y="42" width="60" height="30" rx="13"';
      back = tool ? HG(`<rect class="tool" ${plate}/>`) : '';
      front = (tool ? HG(`<rect class="tool-ghost" ${plate}/>`) : '') + arm(SL, '78,80', [150, 58]) + arm(SR, '282,80', [210, 58]);
      lbl = '뒤통수 (머리 뒤)';
    }
  } else if (kind === 'collar') {
    zone = '<ellipse class="zone" cx="157" cy="131" rx="17" ry="5.5"/>';
    front = nearArm + limb('M246,128 L228,166 L172,132', 13)
      + (tool === 'dana' ? '<g class="tl"><rect class="tool" x="140" y="119" width="36" height="19" rx="9" transform="rotate(-8 158 128)"/><path class="tool-in" d="M145,129 L171,125"/></g>' : '') + hand(171, 131, -10);
  } else {
    zone = '<ellipse class="zone" cx="180" cy="112" rx="40" ry="9"/>';
    front = nearArm + farArm;
  }
  const sided = kind === 'collar' || (kind === 'scalp' && vi === 1); // 오른쪽·왼쪽이 있는 그림
  const mirror = sided && o.side === 'L';
  const g = back + shoulders + zone + head + front;
  const sideTxt = sided ? `<text class="side" x="${mirror ? 300 : 60}" y="164">${mirror ? '왼쪽' : '오른쪽'}</text>` : '';
  const lblTxt = lbl ? `<text class="vl" x="326" y="-14" text-anchor="end">${lbl}</text>` : '';
  return `<g${mirror ? ' transform="translate(360 0) scale(-1 1)"' : ''}>${g}</g>${sideTxt}${lblTxt}`;
}

// ── 옆으로 누운 앞모습 (겨드랑이). 오른쪽으로 누움 = 머리 화면 왼쪽, 얼굴이 이쪽을 봄. side 'L' = 좌우 반전
// 도구는 몸과 직각이라 끝 단면이 보임. 아래 팔은 머리 위로 뻗고 그 위에 머리, 위 팔은 앞 바닥을 짚음, 위 무릎은 세움.
function sideFigure(step, o) {
  const p = (step.pos || [])[Math.min(o.vert || 0, (step.pos || []).length - 1)] || { x: 104 };
  const tool = step.tools[0] || 'towel', th = H[tool], top = FLOOR - th, x = p.x;
  // 몸통: 위쪽 윤곽(왼쪽 어깨 → 갈비 → 허리 → 골반)은 고정, 아래쪽은 도구 위에 얹힘
  const sh = [98, 121];
  const bottom = `M${sh[0]},${sh[1]} C${f1(x - 10)},${f1(top + 1)} ${f1(x - 2)},${f1(top - 0.5)} ${f1(x + 6)},${f1(top)} C${f1(x + 30)},${f1(top + 4)} 176,138 206,139.3 L238,139.3`;
  const upper = 'M238,139.3 C246,132 247,112 236,103 C226,96 212,100 200,106 C186,112 170,103 150,98 C132,94 112,92 100,97';
  const torso = `<path class="fill" d="${bottom} ${upper.replace(/^M238,139.3 /, '')} Z"/><path class="body" d="${bottom} M238,139.3 C246,132 247,112 236,103 C226,96 212,100 200,106 C186,112 170,103 150,98 C132,94 112,92 100,97"/>`;
  const legs = limb('M232,130 L322,134', 15) + '<path class="lo" d="M320,134 L336,138" stroke-width="10"/><path class="li" d="M320,134 L336,138" stroke-width="7"/>'
    + limb('M226,112 L268,84 L282,133', 16) + '<path class="lo" d="M280,136 L296,138" stroke-width="10"/><path class="li" d="M280,136 L296,138" stroke-width="7"/>';
  const lowArm = limb(`M${sh[0] + 4},${sh[1] + 2} L54,133 L16,133`, 10) + '<ellipse class="li-f" cx="12" cy="133" rx="5.5" ry="4"/>';
  const topArm = limb('M110,100 L136,120 L162,135', 9) + '<ellipse class="li-f" cx="167" cy="135.5" rx="6" ry="4"/>';
  // 머리: 정수리가 왼쪽, 턱이 오른쪽. 아래 팔 위에 얹힘
  const hx = 58, hy = 103;
  const head = `<path class="fill" d="M80,94 L100,96 L100,121 L80,116Z"/><path class="body" d="M82,93 L100,97 M82,117 L99,121"/>
    <ellipse class="fill" cx="${hx}" cy="${hy}" rx="27" ry="22"/><ellipse class="body" cx="${hx}" cy="${hy}" rx="27" ry="22"/>
    <path class="hair" d="M44,82 C30,86 27,102 30,115 C33,124 42,126 50,125 C40,118 38,108 40,100 C42,92 46,86 52,83Z"/>
    <path class="thin" d="M63,93 q1.6,3 0,6 M63,107 q1.6,3 0,6 M77,100 q2,4 0,8"/>
    <path class="body" d="M56,81 c0,-4 8,-5 10,-1 M56,125 c0,4 8,5 10,1"/>`;
  const zone = `<ellipse class="zone" cx="${f1(x + 2)}" cy="${f1(top - 3)}" rx="15" ry="6"/>`;
  const plab = p.lbl ? `<text class="vl" x="${f1(x + 2)}" y="${f1(top - 13)}" text-anchor="middle">${p.lbl}</text>` : '';
  const mirror = o.side === 'L';
  const g = `${drawTool(tool, x, top)}${legs}${lowArm}<path class="fill" d="M${sh[0]},${sh[1]} L104,97 L100,97Z"/>${torso}${head}${zone}${topArm}`;
  const sideTxt = `<text class="side" x="${mirror ? 300 : 50}" y="64">${mirror ? '왼쪽으로 누워서' : '오른쪽으로 누워서'}</text>`;
  return `<line class="floor" x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}"/><g${mirror ? ' transform="translate(350 0) scale(-1 1)"' : ''}>${g}</g>`
    + `${sideTxt}${mirror ? plab.replace(/x="([\d.]+)"/, (_, v) => `x="${f1(350 - v)}"`) : plab}${label(mirror ? 350 - x : x, TOOL_NAME[tool])}`;
}

function figureSvg(step, o = {}) {
  if (step.pose === 'side') return `<svg class="fig" viewBox="0 54 350 102" role="img" aria-label="${step.title} 자세 그림">${sideFigure(step, o)}</svg>`;
  const sit = step.pose === 'sit';
  const sc = sit ? null : sceneOf(step, o);
  const neckCrop = !sit && !!(sc.head || (sc.body && sc.body.x < 135));
  const vb = sit ? '30 -30 300 206' : neckCrop ? '-2 32 202 124' : '0 38 330 116';
  const inner = sit ? sitFigure(step, o) : lieFigure(step, o);
  return `<svg class="fig${neckCrop ? ' zoom' : ''}" viewBox="${vb}" role="img" aria-label="${step.title} 자세 그림">${inner}</svg>`;
}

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
const HIP_PIVOT = [250, 138];    // 상체를 들 때 도는 점 (엉덩이)
// 뒤통수 → 얼굴 → 목 앞 (얼굴은 위를 봄)
const HEAD_D = 'M74,132 C62,141 36,141 24,126 C12,111 13,88 30,75 C40,67 52,64 62,64 C66,64 69,65 71,66 C74,62 76,58 78,56 Q82,53 83,58 L83,62 Q85,63 87,63 Q90,62 91,65 Q93,66 92,68 Q94,69 94,71 Q95,73 98,73 Q103,73 104,78 C105,84 106,88 110,91 C118,95 124,97 131,99';
const NECK_BACK = [[74, 132], [96, 118], [112, 128]];     // 목 뒤 곡선 (2차) 1
const NECK_BACK2 = [[112, 128], [120, 134], [131, 139]];  // 2
const HEAD_FILL = HEAD_D + ' L131,139 Q120,134 112,128 Q96,118 74,132Z';
const HEAD_LINE = HEAD_D + ' M131,139 Q120,134 112,128 Q96,118 74,132';
const SKULL = [...cub([74, 132], [62, 141], [36, 141], [24, 126], 10), ...cub([24, 126], [12, 111], [13, 88], [30, 75], 6)];
const HAIRLINE = [80, 128];
const HS = 0.85, HC = [128, 120];
const hs = p => [HC[0] + HS * (p[0] - HC[0]), HC[1] + HS * (p[1] - HC[1])];
const HEAD_T = `translate(${HC[0] * (1 - HS)} ${HC[1] * (1 - HS)}) scale(${HS})`;  // 머리카락 경계 (뒤통수 아래 오목한 곳)
// 목뼈 1~7번 (목 뒤 곡선에서 몸 안쪽으로)
const VPOS = (() => {
  const pts = [0.3, 0.52, 0.72, 0.9].map(t => quad(...NECK_BACK, t)).concat([0.25, 0.55, 0.85].map(t => quad(...NECK_BACK2, t)));
  return pts.map(([x, y]) => [x - 2.5, y - 6.5]);
})();
const TORSO_FILL = 'M131,102 C152,95 180,93 202,99 C216,103 228,109 242,115 C252,119 256,128 252,135 C250,139 244,140 238,140 L131,136Z';
const TORSO_LINE = 'M131,102 C152,95 180,93 202,99 C216,103 228,109 242,115 M252,124 C255,130 251,138 244,140 L131,136.5';
const BACK_PT = x => [x, 139.2];

const limb = (d, w) => `<path class="lo" d="${d}" stroke-width="${w + 3}"/><path class="li" d="${d}" stroke-width="${w}"/>`;
const ARM_SIDE = limb('M142,114 L184,131 L224,132', 8) + '<ellipse class="li-f" cx="229" cy="131.5" rx="5.5" ry="4"/>';
const ARM_CROSS = limb('M140,110 L164,82 L136,96', 8) + '<ellipse class="li-f" cx="133" cy="98" rx="5" ry="4"/>';
const LEG = limb('M244,124 L292,82 L320,128', 18) + '<path class="lo" d="M316,134 L344,138" stroke-width="10"/><path class="li" d="M316,134 L344,138" stroke-width="7"/>';

// ── 도구 (옆에서 본 단면 + 살짝 비스듬히 보이는 안쪽 면). top = 몸에 닿는 높이
const DEPTH = [7, -5];
function toolWave(x, top) {
  const w = 12, d = DEPTH;
  return `<g class="tl"><path class="tool back" d="M${f1(x - w + d[0])},${f1(top + d[1] + 3)} q${f1(w / 2)},-5 ${f1(w)},0 q${f1(w / 2)},-5 ${f1(w)},0 L${f1(x + w + d[0])},${FLOOR + d[1]} L${f1(x + w)},${FLOOR}"/>`
    + `<rect class="tool" x="${f1(x - w)}" y="${f1(top)}" width="${2 * w}" height="${f1(FLOOR - top)}" rx="4"/></g>`;
}
function toolStick(x, top) {
  const r = (FLOOR - top) / 2, cy = top + r;
  return `<g class="tl"><path class="tool back" d="M${f1(x)},${f1(top)} l${DEPTH[0]},${DEPTH[1]} a${f1(r)},${f1(r)} 0 0 1 0,${f1(2 * r)} l${-DEPTH[0]},${-DEPTH[1]}"/>`
    + `<circle class="tool" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r)}"/><circle class="tool-in" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r * 0.55)}"/></g>`;
}
function toolDana(x, top, lean) {
  // 손잡이 몸통 + 위쪽 둥근 돌기 셋. lean: 베개에 비스듬히 기댈 때 기울기(도)
  const h = FLOOR - top, g = `<path class="tool" d="M${f1(x - 11)},${FLOOR} L${f1(x - 8)},${f1(top + 6)} Q${f1(x)},${f1(top + 1)} ${f1(x + 8)},${f1(top + 6)} L${f1(x + 11)},${FLOOR}Z"/>`
    + [-5.5, 0, 5.5].map(dx => `<circle class="tool" cx="${f1(x + dx)}" cy="${f1(top + 3.4 - (dx ? 0 : 1))}" r="3"/>`).join('');
  return `<g class="tl"${lean ? ` transform="rotate(${lean} ${f1(x)} ${FLOOR})"` : ''}>${g}</g>`;
}
function toolDoke(x, top, down) {
  // 도자기 몸통 + 돌기 여섯 개(옆에서 셋). down: 돌기가 아래 (어깨 위에 올릴 때)
  const s = down ? 1 : -1, base = down ? top : FLOOR, kn = down ? top + 14 : top + 3;
  return `<g class="tl"><path class="tool" d="M${f1(x - 15)},${f1(base)} Q${f1(x)},${f1(base + s * 18)} ${f1(x + 15)},${f1(base)}Z"/>`
    + [-7.5, 0, 7.5].map(dx => `<circle class="tool" cx="${f1(x + dx)}" cy="${f1(kn + (dx ? (down ? -2 : 2) : 0))}" r="3.4"/>`).join('') + '</g>';
}
function toolTowel(x, top) {
  const r = (FLOOR - top) / 2, cy = top + r;
  return `<g class="tl"><circle class="tool towel" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r)}"/><path class="tool-in" d="M${f1(x)},${f1(cy)} a${f1(r * 0.3)},${f1(r * 0.3)} 0 1 1 ${f1(r * 0.3)},${f1(r * 0.3)} a${f1(r * 0.6)},${f1(r * 0.6)} 0 1 1 ${f1(-r * 0.9)},${f1(-r * 0.5)}"/></g>`;
}
const H = { wave: 20, stick: 19, dana: 22, doke: 14, towel: 12, towelHead: 13, towelHigh: 20 };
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

// 단계별 배치: { body:{at:x, tool}, head:{pt, tool} , support }
function sceneOf(step, o) {
  const have = new Set(o.have || []);
  const id = step.id;
  const headSupport = have.has('wave') && id !== 'waveT' ? 'wave' : 'towelHead';
  const S = {
    waveOcc: { head: { pt: HAIRLINE, tool: 'wave' } }, waveHold: { head: { pt: HAIRLINE, tool: 'wave' } }, waveFlip: { head: { pt: HAIRLINE, tool: 'wave', flip: true } },
    stickOcc: { head: { pt: HAIRLINE, tool: 'stick' } }, towelOcc: { head: { pt: HAIRLINE, tool: 'towel' } },
    comboOcc: { head: { pt: HAIRLINE, tool: 'dana', lean: 14, with: 'wave' } },
    danaMarch: { head: { pt: VPOS[o.vert || 0], tool: 'dana' } },
    towelNeck: { head: { pt: VPOS[3], tool: 'towel' } },
    comboCT: { body: { x: 127, tool: 'dana', lean: -14, with: 'wave' }, support: 'towelHigh' },
    danaCT: { body: { x: 127, tool: 'dana' }, support: 'towelHigh' },
    waveCT: { body: { x: 127, tool: 'wave' }, support: 'towelHigh' },
    stickCT: { body: { x: 127, tool: 'stick' }, support: 'towelHigh' },
    stickBack: { body: { x: 160, tool: 'stick' }, support: headSupport },
    waveT: { body: { x: 160, tool: 'wave' }, support: null },
    dokeScap: { body: { x: 160, tool: 'doke' }, support: headSupport },
  };
  return S[id] || {};
}

function lieFigure(step, o) {
  const sc = sceneOf(step, o);
  let a1 = 0, a2 = 0;
  // 1) 등 밑 도구: 상체를 들어 도구 높이에 닿게
  if (sc.body) a1 = solve(a => rot(BACK_PT(sc.body.x + 0), HIP_PIVOT, a)[1], FLOOR - H[sc.body.tool], 0, 20);
  // 2) 머리: 뒤통수·목 밑 도구에 닿게 들거나, 받침(바닥·수건·베개)까지 내림
  const low = sc.head && hs(sc.head.pt)[0] > 104; // 목 아래쪽(4번~)은 머리보다 목·등이 들림
  if (sc.head && !low) a2 = solve(a => pose(a1, a).head(sc.head.pt)[1], FLOOR - H[sc.head.tool], 0, 35);
  else {
    if (low) a1 = solve(a => pose(a, 0).head(sc.head.pt)[1], FLOOR - H[sc.head.tool], 0, 25);
    const sup = sc.support ? H[sc.support] : 0;
    a2 = solve(a => skullLow(pose(a1, a)), FLOOR - sup, -30, 30);
    if (low) a2 = Math.max(a2, solve(a => pose(a1, a).head(sc.head.pt)[1], FLOOR - H[sc.head.tool], -30, 30));
  }
  const P = pose(a1, a2);
  const hT = `rotate(${f1(a1)} ${HIP_PIVOT}) rotate(${f1(a2)} ${NECK_PIVOT})`, bT = `rotate(${f1(a1)} ${HIP_PIVOT})`;

  // 도구
  let tools = '', labels = '';
  if (sc.head) {
    const p = P.head(sc.head.pt), top = FLOOR - H[sc.head.tool];
    const t = sc.head.tool;
    if (sc.head.with === 'wave') { tools += toolWave(p[0] + 20, FLOOR - H.wave + 4); labels += label(p[0] + 26, '웨이브 베개'); }
    tools += t === 'wave' ? toolWave(p[0], top) : t === 'stick' ? toolStick(p[0], top) : t === 'dana' ? toolDana(p[0], top, sc.head.lean) : toolTowel(p[0], top);
    labels += label(p[0] - (sc.head.with ? 8 : 0), { wave: '웨이브 베개', stick: '웨이브 스틱', dana: '다나손', towel: '수건' }[t]);
  }
  if (sc.body) {
    const p = P.body(BACK_PT(sc.body.x)), top = FLOOR - H[sc.body.tool], t = sc.body.tool;
    if (sc.body.with === 'wave') { tools += toolWave(p[0] - 20, FLOOR - H.wave + 4); labels += label(p[0] - 30, '웨이브 베개'); }
    tools += t === 'wave' ? toolWave(p[0], top) : t === 'stick' ? toolStick(p[0], top) : t === 'doke' ? toolDoke(p[0], top) : toolDana(p[0], top, sc.body.lean);
    labels += label(p[0] + (sc.body.with ? 6 : 0), { wave: '웨이브 베개', stick: '웨이브 스틱', dana: '다나손', doke: '도깨비손' }[t]);
  }
  if (!sc.head && sc.support) {
    const low = SKULL.map(P.head).reduce((m, q) => q[1] > m[1] ? q : m);
    tools += sc.support === 'wave' ? toolWave(low[0], FLOOR - H.wave) : toolTowel(low[0], FLOOR - H[sc.support]);
    labels += label(low[0], sc.support === 'wave' ? '웨이브 베개' : '수건');
  }

  // 닿는 곳 강조
  const z = step.zone;
  const vi = step.march ? (o.vert || 0) : -1;
  const hz = z === 'occ' ? `<ellipse class="zone" cx="${HAIRLINE[0] - 4}" cy="${HAIRLINE[1] + 2}" rx="15" ry="9" transform="rotate(-20 ${HAIRLINE[0] - 4} ${HAIRLINE[1] + 2})"/>`
    : z === 'neck' ? (vi >= 0 ? `<circle class="zone" cx="${f1(VPOS[vi][0] + 1)}" cy="${f1(VPOS[vi][1] + 4)}" r="8"/>` : '') : '';
  const bz = z === 'ct' ? '<ellipse class="zone" cx="128" cy="135" rx="13" ry="7"/>'
    : z === 'back' ? '<ellipse class="zone" cx="160" cy="135" rx="28" ry="6.5"/>'
    : z === 'scap' ? '<ellipse class="zone" cx="163" cy="135" rx="18" ry="6.5"/>' : '';
  const showSpine = ['occ', 'neck', 'ct'].includes(z);
  const verts = !showSpine ? '' : VPOS.map((p, i) => { const q = VPOS[Math.min(6, i + 1)], r0 = VPOS[Math.max(0, i - 1)], ang = Math.atan2(q[1] - r0[1], q[0] - r0[0]) * 180 / Math.PI; return `<rect class="v${i === vi ? ' on' : ''}" x="${f1(p[0] - 3.4)}" y="${f1(p[1] - 2.6)}" width="6.8" height="5.2" rx="1.6" transform="rotate(${f1(ang)} ${f1(p[0])} ${f1(p[1])})"/>`; }).join('');
  const vlab = vi >= 0 ? (() => { const p = P.head(VPOS[vi]); return `<text class="vl" x="${f1(p[0] + 3)}" y="${f1(p[1] - 16)}">목 ${vi + 1}번</text>`; })() : '';

  return `
    <line class="floor" x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}"/>
    ${tools}
    ${LEG}
    <g transform="${bT}">
      <path class="fill" d="${TORSO_FILL}"/><path class="body" d="${TORSO_LINE}"/>
      ${bz}
      ${step.arms === 'cross' ? ARM_CROSS : ARM_SIDE}
    </g>
    <g transform="${hT} ${HEAD_T}">
      <path class="fill" d="${HEAD_FILL}"/>
      <path class="hair" d="M30,75 C20,84 15,98 17,112 C19,124 28,134 42,139 C30,128 25,114 27,100 C28,90 31,82 36,76Z"/>
      <path class="body" d="${HEAD_LINE}"/>
      <path class="thin" d="M66,70 q4,2.4 8,0"/>
      <path class="thin" d="M55,96 c-6,0 -8,5 -8,9 c0,5 3,8 7,8 c3,0 4,-3 3,-5"/>
      ${hz}${verts}
    </g>
    ${vlab}
    ${labels}`;
}

// ── 앉은 앞모습. side: 'R' = 오른쪽 어깨 (마주 보니 화면 왼쪽), 'L' = 왼쪽 어깨 (화면 오른쪽, 좌우 반전)
function sitFigure(step, o) {
  const kind = step.id === 'dokeTrap' ? 'doke' : step.id === 'stickTrap' ? 'stick' : step.id === 'handTrap' ? 'hand' : 'none';
  const tilt = kind === 'none' ? 0 : 9; // 누르는 어깨 반대쪽으로 고개 기울임
  const shoulders = `<path class="fill" d="M58,170 C60,138 74,122 110,116 C134,112 156,106 166,96 L194,96 C204,106 226,112 250,116 C286,122 300,138 302,170Z"/>
    <path class="body" d="M58,170 C60,138 74,122 110,116 C134,112 156,106 166,96 M302,170 C300,138 286,122 250,116 C226,112 204,106 194,96"/>
    <path class="thin" d="M132,126 Q152,130 172,126 M228,126 Q208,130 188,126"/>`;
  const head = `<g transform="rotate(${tilt} 180 98)">
    <path class="fill" d="M168,76 L168,100 L192,100 L192,76Z"/><path class="body" d="M168,74 L167,98 M192,74 L193,98"/>
    <ellipse class="fill" cx="180" cy="50" rx="22" ry="27"/><ellipse class="body" cx="180" cy="50" rx="22" ry="27"/>
    <path class="hair" d="M158,52 C155,26 168,20 180,20 C194,20 206,27 202,54 C199,40 188,34 180,34 C170,34 161,40 158,52Z"/>
    <path class="thin" d="M170,52 q3,1.6 6,0 M184,52 q3,1.6 6,0 M176,66 q4,2 8,0"/>
    <path class="body" d="M158,50 c-4,0 -5,8 -1,10 M202,50 c4,0 5,8 1,10"/></g>`;
  const zone = kind === 'none' ? '<ellipse class="zone" cx="180" cy="110" rx="46" ry="10"/>' : '<ellipse class="zone" cx="134" cy="112" rx="22" ry="8" transform="rotate(-14 134 112)"/>';
  let extra = '', lbl = '';
  const nearArm = limb('M84,126 L80,170', 15), farArm = limb('M276,126 L280,170', 15);
  if (kind === 'doke') {
    // 반대 손이 가슴을 가로질러 도깨비손을 누름
    extra = nearArm + toolDoke(134, 92, true).replace('<g class="tl">', '<g class="tl" transform="rotate(-14 134 100)">')
      + limb('M276,126 L246,166 L148,104', 14) + '<path class="li-f hand" d="M140,92 q10,-8 20,2 q4,8 -4,14 q-12,4 -18,-4Z"/>';
    lbl = `<text class="lbl" x="96" y="80">도깨비손</text><line class="lbl-l" x1="112" y1="83" x2="124" y2="92"/>`;
  } else if (kind === 'stick') {
    // 스틱을 어깨 위에 앞뒤로 걸치고 양손으로 당김 (앞모습이라 짧아 보임)
    extra = `<g class="tl"><path class="tool back" d="M126,66 l6,-4 l34,86 l-6,4Z"/><rect class="tool" x="124" y="60" width="13" height="96" rx="6.5" transform="rotate(-22 130 108)"/></g>`
      + limb('M84,126 L84,166 L118,150', 15) + '<ellipse class="li-f" cx="122" cy="148" rx="7" ry="6"/>' + farArm;
    lbl = `<text class="lbl" x="82" y="58">웨이브 스틱</text><line class="lbl-l" x1="108" y1="61" x2="122" y2="70"/>`;
  } else if (kind === 'hand') {
    extra = nearArm + limb('M276,126 L246,166 L150,106', 14) + '<path class="li-f hand" d="M140,98 q10,-8 20,2 q4,8 -4,14 q-12,4 -18,-4Z"/>';
  } else extra = nearArm + farArm;
  const g = shoulders + zone + head + extra;
  const mirror = o.side === 'L';
  return `<g${mirror ? ' transform="translate(360 0) scale(-1 1)"' : ''}>${g}</g>${mirror ? lbl.replace(/x="(\d+)"/g, (m, x) => `x="${360 - x - 40}"`).replace(/x1="(\d+)" y1="(\d+)" x2="(\d+)"/, (m, a, b, c) => `x1="${360 - a}" y1="${b}" x2="${360 - c}"`) : lbl}
    <text class="side" x="${mirror ? 330 : 30}" y="160">${mirror ? '왼쪽' : '오른쪽'}</text>`;
}

function figureSvg(step, o = {}) {
  const sit = step.pose === 'sit';
  const neckCrop = ['occ', 'neck', 'ct'].includes(step.zone) && !sit;
  const vb = sit ? '20 14 320 152' : neckCrop ? '4 50 200 108' : '0 40 360 118';
  const inner = sit ? sitFigure(step, o) : lieFigure(step, o);
  return `<svg class="fig${neckCrop ? ' zoom' : ''}" viewBox="${vb}" role="img" aria-label="${step.title} 자세 그림">${inner}</svg>`;
}

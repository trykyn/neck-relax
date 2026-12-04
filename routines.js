// 이완 단계 모음 + 가진 도구로 루틴 짜기.
// 도구: 웨이브 베개 스페셜 8구(wave) · 웨이브 스틱 8구(stick) · 다나손(dana) · 도깨비손(doke). 수건은 늘 있다고 봄.
//
// 단계: { id, title, tools:[필요한 도구], not:[이 도구가 있으면 빼기], notAm:[아침만 빼기],
//        pose:'lie'|'sit', sit(앉은 그림 종류), zone, am, pm(기본 초, 0 = 그 루틴엔 없음), min, max, order:{am, pm},
//        setup(도구 놓는 법 — 이 문장이 바뀌면 시간을 멈추고 준비 화면), setupKey(같으면 준비 없이 이어감),
//        how:[...], pos:[그림 속 도구 자리 { pt(목뼈 0~6 | 'hair') | body(등 x), lbl, support, say }],
//        cues:[{f(0~1, 단계 안 위치), say, side, vert(pos 번호), move(초: 도구 옮기는 동안 시간 멈춤)}], roll, march, end }
//
// 근거: SNPE 공식 상품 페이지 (snpeshop.com)
//  웨이브 베개 스페셜 8구 (41 x 13.5 x 6.2 cm, 편백 아치): C-무브 — 누워서 목 아래 받치고 머리를 좌우로, 뒷목 전체를 부드럽게.
//        뒤통수가 바닥에 안 닿아 불편하면 머리 밑에 수건. (T-무브는 골반 들기라 운동이어서 뺌)
//  다나손 (20.5 x 11.5 x 8.5 cm, 손가락 모양 돌기 둘): 천장 보고 누워 목 뒤에 가로로 놓고 고개를 천천히 좌우로.
//        목·어깨·등까지 척추 라인을 따라. 두피(정수리·옆머리·관자놀이)를 지그시, 쇄골·목빗근에도.
//        아프거나 뭉친 곳을 찾아 천천히, 세면 수건을 덧대고 약하게부터.
//  도깨비손 (17 x 6 cm, 돌기 3 cm 여섯 개, 도자기): 목 밑에 두고 누워 목·두상 주변을 눌러줌, 등 위쪽 밑에 두고 팔 X자,
//        끓는 물 1분 / 물 뿌려 전자레인지 1분 데워 온찜질, 얼굴·두피.
//  웨이브 스틱 8구 (70 cm, 볼 지름 6.3 cm, 편백): 목 뒤에 가로로 대고 양손으로 양 끝을 잡아 누름 (그 밖엔 주로 다리).
// 시간·순서는 이 앱에서 정함.

const TOOLS = { wave: '웨이브 베개', stick: '웨이브 스틱', dana: '다나손', doke: '도깨비손' };
const TOOL_KEYS = Object.keys(TOOLS);

// 두피 (앉아서, 손에 든 도구로) — 다나손 · 도깨비손 · 손가락
const scalp = (id, tool, name, extra) => ({
  id, title: '두피 · 뒤통수', tools: tool ? [tool] : [], pose: 'sit', sit: 'scalp', zone: 'scalp',
  am: 60, pm: 90, min: 40, max: 150, order: { am: 42, pm: 5 }, ...extra,
  setup: tool ? `편하게 앉아요. ${name}을 양손으로 잡고 돌기를 정수리에 대요.` : '편하게 앉아요. 양손 손가락 끝을 정수리에 대요.',
  how: ['정수리 → 옆머리 → 뒤통수 순서', '지그시 눌렀다 떼며 조금씩 옮기기', '세게 문지르지 않기'],
  cues: [
    { f: 0, vert: 0, say: '정수리를 지그시 눌렀다 떼며 조금씩 옮겨요.' },
    { f: 0.35, vert: 1, say: '옆머리로 내려와요. 귀 위, 관자놀이 근처를 지그시 눌러요.' },
    { f: 0.7, vert: 2, say: '뒤통수로 옮겨요. 머리카락 경계 위를 지그시 누르며 쓸어 내려요.' },
  ],
});

const POOL = [
  // ── 앉아서 (저녁은 먼저 앉아서 풀고 눕기 / 아침은 누웠다가 일어나 앉아서 마무리)
  scalp('scalpDana', 'dana', '다나손'),
  scalp('scalpDoke', 'doke', '도깨비손', { not: ['dana'] }),
  scalp('scalpHand', null, '', { not: ['dana', 'doke'] }),
  {
    id: 'danaCollar', title: '쇄골 · 목 옆', tools: ['dana'], pose: 'sit', sit: 'collar', zone: 'collar', am: 0, pm: 60, min: 40, max: 120, order: { pm: 6 },
    setup: '편하게 앉아요. 다나손 돌기를 오른쪽 쇄골 바로 아래에 대요.',
    how: ['쇄골 아래를 안쪽에서 바깥쪽으로 쓸기', '목 옆 근육은 귀 밑에서 쇄골 쪽으로 살살', '목 앞 맥박 뛰는 곳은 피하기'],
    cues: [
      { f: 0, side: 'R', say: '오른쪽 쇄골 아래를 안쪽에서 바깥쪽으로 천천히 쓸어요.' },
      { f: 0.25, say: '고개를 왼쪽으로 살짝 돌려요. 목 옆을 귀 밑에서 쇄골 쪽으로 살살 쓸어내려요.' },
      { f: 0.5, side: 'L', move: 5, say: '왼쪽으로 바꿔요. 쇄골 아래를 안쪽에서 바깥쪽으로.' },
      { f: 0.75, say: '고개를 오른쪽으로 살짝 돌리고, 목 옆을 위에서 아래로 살살.' },
    ],
  },
  {
    id: 'stickNeck', title: '목 뒤 · 어깨 위', tools: ['stick'], pose: 'sit', sit: 'stick', zone: 'nape', am: 60, pm: 90, min: 40, max: 150, order: { am: 40, pm: 7 },
    setup: '바르게 앉아요. 웨이브 스틱을 목 뒤에 가로로 대고, 양손으로 양 끝 손잡이를 잡아요.',
    how: ['볼이 목 뒤에 닿게', '양손으로 살짝 앞으로 당겨 지그시', '위아래로 천천히 굴리기', '손목·어깨가 힘들면 바로 내려놓기'],
    cues: [
      { f: 0, vert: 0, say: '스틱을 살짝 앞으로 당기며 목 뒤를 위아래로 천천히 굴려요. 머리카락 경계부터 목 아래까지.' },
      { f: 0.5, vert: 1, move: 5, say: '스틱을 어깨 위로 내려요. 양쪽 어깨에 걸치고 지그시 눌러요.' },
      { f: 0.75, say: '어깨를 툭 내리고, 숨을 길게 내쉬어요.' },
    ],
  },

  // ── 누워서: 호흡
  {
    id: 'breath', title: '호흡', tools: [], pose: 'lie', zone: 'none', am: 0, pm: 60, min: 30, max: 90, order: { pm: 10 },
    setup: '무릎을 세우고 바르게 누워요. 쓸 도구는 손 닿는 곳에 두세요.',
    how: ['코로 4초 들이쉬기', '입으로 6초 내쉬기', '내쉴 때마다 어깨를 바닥으로'],
    cues: [
      { f: 0, say: '코로 넷까지 들이쉬고, 입으로 여섯까지 내쉬어요.' },
      { f: 0.5, say: '내쉴 때마다 어깨와 머리가 조금 더 무거워져요.' },
    ],
  },

  // ── 누워서: 목 받치고 좌우 (C-무브)
  {
    id: 'waveC', title: '목 받치고 좌우 (C-무브)', tools: ['wave'], pose: 'lie', zone: 'neck', am: 150, pm: 180, min: 90, max: 300, order: { am: 10, pm: 20 }, roll: 5,
    setup: '무릎 세우고 누워서, 웨이브 베개를 가로로 목 아래에 받쳐요. 뒤통수가 바닥에 안 닿아 불편하면 머리 밑에 수건을 받쳐요.',
    setupKey: 'wave-neck',
    pos: [{ pt: 4, lbl: '목 아래' }, { pt: 'hair', lbl: '뒤통수 아래' }],
    how: ['베개는 몸과 직각, 목 아래', '손은 쓰지 않고 머리 무게로만', '머리를 좌우로 천천히, 한쪽에 5초', '세면 베개 위에 수건'],
    cues: [
      { f: 0, vert: 0, say: '머리를 천천히 좌우로 움직여요. 소리에 맞춰 한쪽에 5초씩.' },
      { f: 0.5, vert: 1, move: 5, say: '베개를 손가락 두 마디만큼 머리 쪽으로 올려요. 뒤통수 바로 아래에서 계속 좌우로.' },
      { f: 0.8, say: '턱에 힘 빼고, 어깨도 바닥으로 툭 내려놔요.' },
    ],
  },
  {
    id: 'waveHold', title: '뻐근한 쪽에서 머물기', tools: ['wave'], pose: 'lie', zone: 'neck', am: 60, pm: 60, min: 40, max: 120, order: { am: 11, pm: 21 },
    setupKey: 'wave-neck',
    pos: [{ pt: 'hair' }],
    how: ['더 뻐근한 쪽으로 고개를 돌리고 멈추기', '숨 세 번 길게', '시원한 정도까지만, 찌릿하면 바로 풀기'],
    cues: [
      { f: 0, say: '더 뻐근한 쪽으로 고개를 돌리고 멈춰요. 숨을 세 번 길게 내쉬어요.' },
      { f: 0.5, say: '반대쪽으로 천천히 돌려서, 또 숨 세 번.' },
    ],
  },
  {
    id: 'stickC', title: '목 받치고 좌우', tools: ['stick'], not: ['wave'], pose: 'lie', zone: 'neck', am: 150, pm: 180, min: 90, max: 300, order: { am: 10, pm: 20 }, roll: 5,
    setup: '무릎 세우고 누워서, 웨이브 스틱을 가로로 목 아래에 받쳐요. 세면 수건을 덮어요.',
    pos: [{ pt: 4, lbl: '목 아래' }, { pt: 'hair', lbl: '뒤통수 아래' }],
    how: ['스틱은 몸과 직각, 목 아래', '머리 무게로만', '머리를 좌우로 천천히, 한쪽에 5초'],
    cues: [
      { f: 0, vert: 0, say: '머리를 천천히 좌우로 움직여요. 한쪽에 5초씩.' },
      { f: 0.5, vert: 1, move: 5, say: '스틱을 조금 머리 쪽으로 올려요. 뒤통수 바로 아래에서 계속.' },
    ],
  },
  {
    id: 'towelC', title: '목 받치고 좌우', tools: [], not: ['wave', 'stick', 'dana', 'doke'], pose: 'lie', zone: 'neck', am: 150, pm: 180, min: 90, max: 300, order: { am: 10, pm: 20 }, roll: 5, towel: true,
    setup: '수건을 단단히 말아 목 아래에 받치고 누워요.',
    pos: [{ pt: 4 }],
    how: ['머리 무게로만', '머리를 좌우로 천천히, 한쪽에 5초'],
    cues: [{ f: 0, say: '머리를 천천히 좌우로 움직여요. 한쪽에 5초씩.' }],
  },

  // ── 누워서: 다나손 척추 라인 (목 위 → 목과 등 경계)
  {
    id: 'danaSpine', title: '다나손 척추 라인', tools: ['dana'], pose: 'lie', zone: 'spine', am: 160, pm: 240, min: 120, max: 320, order: { am: 20, pm: 30 }, march: true, roll: 5,
    setup: '다나손을 가로로, 두 돌기 사이에 목뼈가 들어가게 뒤통수 바로 아래에 두고 누워요. 세면 수건을 덮어요.',
    pos: [
      { pt: 0, lbl: '목 위', say: '두 돌기 사이에 목뼈. 고개를 천천히 좌우로 움직여요.' },
      { pt: 3, lbl: '목 가운데', say: '손가락 두 마디만큼 아래, 목 가운데로 옮겨요. 고개를 좌우로 살살.' },
      { pt: 6, lbl: '목 아래', say: '목 아래쪽으로 옮겨요. 아픈 곳에선 숨 한 번 머물러요.' },
      { body: 124, lbl: '목·등 경계', support: 'towelHigh', say: '목 아래 툭 튀어나온 뼈 바로 밑으로 옮겨요. 머리가 뒤로 넘어가면 수건을 받쳐요.' },
    ],
    how: ['다나손은 가로로, 두 돌기 사이에 목뼈', '고개를 천천히 좌우로', '안내에 맞춰 한 칸씩 아래로', '세면 수건을 덧대고 약하게부터'],
    cues: [],
  },

  // ── 누워서: 도깨비손 목 받치기 (데워 쓰면 온찜질)
  {
    id: 'dokeNeck', title: '도깨비손 목 받치기', tools: ['doke'], notAm: ['wave', 'dana'], pose: 'lie', zone: 'neck', am: 90, pm: 150, min: 60, max: 240, order: { am: 12, pm: 35 },
    setup: '도깨비손을 가로로, 돌기가 위로 오게 목 아래에 두고 누워요. 데웠으면 손목 안쪽에 먼저 대서 뜨겁지 않은지 봐요.',
    pos: [{ pt: 4 }],
    how: ['돌기 여섯 개가 목과 뒤통수 주변을 받침', '고개를 아주 작게 좌우로', '편해지면 그냥 머물며 숨 쉬기'],
    cues: [
      { f: 0, say: '고개를 아주 작게 좌우로 굴려요.' },
      { f: 0.5, say: '이제 움직이지 말고 머물러요. 내쉴 때마다 목이 더 무거워져요.' },
    ],
  },

  // ── 누워서: 등 위쪽 (날개뼈 사이)
  {
    id: 'dokeBack', title: '등 위쪽 받치기', tools: ['doke'], pose: 'lie', zone: 'back', am: 90, pm: 150, min: 60, max: 240, order: { am: 30, pm: 40 }, arms: 'cross',
    setup: '도깨비손을 가로로 날개뼈 사이 높이에 두고 누워요. 팔은 가슴 위에 X자로. 머리가 뒤로 넘어가면 수건을 받쳐요.',
    pos: [{ body: 158, support: 'towelHigh' }],
    how: ['도깨비손은 몸과 직각, 날개뼈 사이', '팔을 X자로 모으면 등이 넓게 닿음', '몸통을 아주 조금씩 좌우로', '아픈 점에선 숨 쉬며 머물기'],
    cues: [
      { f: 0, say: '몸통을 아주 조금씩 좌우로 움직여요. 숨은 길게.' },
      { f: 0.5, move: 6, say: '엉덩이를 살짝 들어 도깨비손을 손 한 뼘 아래로 옮겨요.' },
      { f: 0.55, say: '다시 조금씩 좌우로, 아픈 점에선 머물러요.' },
    ],
  },
  {
    id: 'stickBack', title: '등 위쪽 굴리기', tools: ['stick'], not: ['doke'], pose: 'lie', zone: 'back', am: 90, pm: 150, min: 60, max: 240, order: { am: 30, pm: 40 }, roll: 6, arms: 'cross',
    setup: '웨이브 스틱을 가로로 날개뼈 높이에 두고 누워요. 머리 밑엔 웨이브 베개나 수건. 팔은 가슴 위에 X자로.',
    pos: [{ body: 158, support: 'head' }],
    how: ['스틱은 몸과 직각, 날개뼈 높이', '팔을 X자로 모으면 날개뼈가 벌어져 더 잘 닿음', '몸통을 좌우로 조금씩 굴리기'],
    cues: [
      { f: 0, say: '몸통을 천천히 좌우로 굴려요. 날개뼈 안쪽이 스틱에 닿게.' },
      { f: 0.5, move: 6, say: '엉덩이를 살짝 들어서 스틱을 손 한 뼘만큼 아래로 옮겨요.' },
      { f: 0.55, say: '다시 천천히 좌우로.' },
    ],
  },
  {
    id: 'waveBack', title: '등 위쪽 굴리기', tools: ['wave'], not: ['doke', 'stick'], pose: 'lie', zone: 'back', am: 90, pm: 150, min: 60, max: 210, order: { am: 30, pm: 40 }, roll: 6, arms: 'cross',
    setup: '웨이브 베개를 가로로 날개뼈 높이에 두고 누워요. 머리 밑엔 수건. 팔은 가슴 위에 X자, 무릎은 세워요.',
    pos: [{ body: 158, support: 'towelHigh' }],
    how: ['베개는 몸과 직각, 날개뼈 높이', '몸통을 좌우로 천천히', '세면 베개 위에 수건'],
    cues: [
      { f: 0, say: '몸통을 천천히 좌우로 굴려요.' },
      { f: 0.5, move: 6, say: '베개를 조금 아래로 옮겨요.' },
      { f: 0.55, say: '다시 천천히 좌우로.' },
    ],
  },

  // ── 마무리 (남는 시간은 여기서 채움)
  {
    id: 'amEnd', title: '마무리', tools: [], pose: 'sit', zone: 'none', am: 30, pm: 0, min: 20, max: 120, order: { am: 99 }, end: true,
    setup: '도구를 내려놓고 편하게 앉아요.',
    how: ['어깨를 툭 떨어뜨리기', '목이 가벼운지 느껴보기', '천천히 숨 쉬기'],
    cues: [{ f: 0, say: '어깨를 툭 떨어뜨려요. 목이 가벼워졌는지 느껴봐요.' }],
  },
  {
    id: 'pmEnd', title: '그냥 눕기', tools: [], pose: 'lie', zone: 'none', am: 0, pm: 60, min: 40, max: 180, order: { pm: 99 }, end: true,
    setup: '도구를 모두 빼고 바닥에 그대로 누워요.',
    how: ['머리 무게가 바닥에 퍼지는 느낌', '숨은 길게', '일어날 땐 옆으로 돌아서'],
    cues: [
      { f: 0, say: '머리 무게가 바닥에 퍼지는 걸 느껴요.' },
      { f: 0.7, say: '천천히 옆으로 돌아서 일어나요. 수고했어요.' },
    ],
  },
];
const STEPS = Object.fromEntries(POOL.map(s => [s.id, s]));

const ROUTINES = {
  am: { name: '아침', mins: 10, note: '가볍게 깨우기 · 압은 약하게' },
  pm: { name: '저녁', mins: 20, note: '깊게 풀기 · 자기 전에' },
};

// 가진 도구로 루틴 짜기 → [{ id, dur }]
function buildRoutine(r, have) {
  const H = new Set(have), target = ROUTINES[r].mins * 60;
  const ok = s => s[r] > 0 && s.tools.every(t => H.has(t)) && !(s.not || []).some(t => H.has(t)) && !(r === 'am' && (s.notAm || []).some(t => H.has(t)));
  const list = POOL.filter(ok).sort((a, b) => a.order[r] - b.order[r]).map(s => ({ id: s.id, dur: s[r] }));
  // 목표 시간에 맞게 늘이거나 줄임 (단계마다 min~max 안에서, 10초 단위)
  const lim = id => [STEPS[id].min || 20, STEPS[id].max || 600];
  const sum = () => list.reduce((a, x) => a + x.dur, 0);
  const f = target / sum();
  for (const x of list) { const [lo, hi] = lim(x.id); x.dur = Math.min(hi, Math.max(lo, Math.round(x.dur * f / 10) * 10)); }
  for (let guard = 0; guard < 200 && sum() !== target; guard++) {
    const diff = target - sum(), step = Math.sign(diff) * Math.min(10, Math.abs(diff));
    // 마무리부터, 그다음 긴 단계부터
    const cand = list.filter(x => { const [lo, hi] = lim(x.id); return step > 0 ? x.dur + step <= hi : x.dur + step >= lo; })
      .sort((a, b) => (STEPS[b.id].end ? 1 : 0) - (STEPS[a.id].end ? 1 : 0) || b.dur - a.dur);
    if (!cand.length) break;
    cand[0].dur += step;
  }
  return list;
}

// 단계 안 안내 (초 단위로 바꿈). 척추 라인은 자리(pos)마다 칸을 나눠 자동으로, 옮기는 동안 5초 멈춤.
function stepCues(step, dur) {
  if (step.march) {
    const seg = dur / step.pos.length;
    return step.pos.map((p, i) => ({ t: Math.round(i * seg), say: p.say, vert: i, move: i ? 5 : 0 }));
  }
  return step.cues.map(c => ({ ...c, t: Math.round(c.f * dur) }));
}

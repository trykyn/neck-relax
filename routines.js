// 이완 단계 모음 + 가진 도구로 루틴 짜기.
// 도구: 웨이브 베개(wave) · 웨이브 스틱(stick, 8구 긴 것, 누워서만 씀) · 다나손(dana) · 도깨비손(doke). 수건은 늘 있다고 봄.
//
// 단계: { id, title, tools:[필요한 도구], not:[이 도구가 있으면 빼기], notAm:[아침만 빼기],
//        pose:'lie'|'sit', zone, am, pm(기본 초, 0 = 그 루틴엔 없음), min, max, order:{am, pm},
//        setup(도구 놓는 법 — 이 문장이 바뀌면 시간을 멈추고 준비 화면), setupKey(같으면 준비 없이 이어감),
//        how:[...], cues:[{f(0~1, 단계 안 위치), say, side, move(초: 도구 옮기는 동안 시간 멈춤)}], roll, march, end }
// 근거: SNPE C-무브(웨이브 베개를 머리카락 경계에 대고 머리 무게로 좌우), 다나손 C1→C7 한 마디씩 ·
//       베개에 비스듬히 기대 C1-후두골 / C7-T1, T-무브(어깨 밑 베개, 팔 교차, 몸통 좌우), 도깨비손 목·어깨·날개뼈 지압.
//       웨이브 스틱은 공식 설명을 못 찾아서 같은 원리(몸무게로 누르고 천천히 굴리기)로 씀. 시간·순서는 이 앱에서 정함.

const TOOLS = { wave: '웨이브 베개', stick: '웨이브 스틱', dana: '다나손', doke: '도깨비손' };
const TOOL_KEYS = Object.keys(TOOLS);

const VERT = [
  '목 1번. 뒤통수 바로 아래 오목한 곳',
  '목 2번. 한 마디 아래로',
  '목 3번',
  '목 4번. 목 가운데예요. 높이가 안 맞으면 수건을 받쳐요',
  '목 5번',
  '목 6번',
  '목 7번. 목 아래 툭 튀어나온 뼈 바로 위',
];

const POOL = [
  // ── 앉아서 (저녁은 먼저 앉아서 어깨를 풀고 눕기 / 아침은 누웠다가 일어나 앉아서 마무리)
  {
    id: 'dokeTrap', title: '어깨 위 누르기', tools: ['doke'], pose: 'sit', zone: 'trap', am: 90, pm: 120, min: 60, max: 180, order: { am: 40, pm: 5 },
    setup: '바르게 앉아요. 도깨비손을 오른쪽 어깨 위, 목과 어깨 끝 사이 가장 뭉친 곳에 올리고 왼손으로 잡아요.',
    how: ['돌기를 어깨 위 뭉친 곳에', '반대 손으로 지그시, 문지르지 말고 누르기', '고개를 반대쪽으로 살짝 기울이면 더 깊게'],
    cues: [
      { f: 0, side: 'R', say: '왼손으로 도깨비손을 오른쪽 어깨 위에 대고 지그시 눌러요.' },
      { f: 0.25, say: '고개를 왼쪽으로 살짝 기울여요. 숨은 길게 내쉬어요.' },
      { f: 0.5, side: 'L', move: 8, say: '왼쪽 어깨로 옮겨요. 오른손으로 지그시.' },
      { f: 0.75, say: '고개를 오른쪽으로 살짝 기울여요.' },
    ],
  },
  {
    id: 'handTrap', title: '손으로 어깨 누르기', tools: [], not: ['doke'], pose: 'sit', zone: 'trap', am: 90, pm: 120, min: 60, max: 180, order: { am: 40, pm: 5 },
    setup: '바르게 앉아요. 왼손 손가락 세 개를 오른쪽 어깨 위 가장 뭉친 곳에 올려요.',
    how: ['손가락 끝으로 지그시 누르기', '고개를 반대쪽으로 살짝', '문지르지 말고 누른 채 숨 쉬기'],
    cues: [
      { f: 0, side: 'R', say: '손가락으로 오른쪽 어깨 위를 지그시 누르고, 고개를 왼쪽으로 살짝 기울여요.' },
      { f: 0.5, side: 'L', move: 5, say: '왼쪽 어깨로 바꿔요. 고개는 오른쪽으로 살짝.' },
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

  // ── 누워서: 뒤통수 (가진 것 중 하나)
  {
    id: 'waveOcc', title: '뒤통수 굴리기', tools: ['wave'], pose: 'lie', zone: 'occ', am: 120, pm: 180, min: 60, max: 300, order: { am: 10, pm: 20 }, roll: 5,
    setup: '무릎 세우고 누워서, 웨이브 베개 날을 세워 뒤통수 아래 머리카락 경계선에 대요. 물결 면은 머리 쪽. 처음이면 얇은 수건을 덮어요.',
    setupKey: 'wave-occ',
    how: ['손은 쓰지 않고 머리 무게로만', '아주 천천히 좌우로, 한쪽에 5초', '턱과 어깨 힘은 빼기'],
    cues: [
      { f: 0, say: '머리를 천천히 좌우로 굴려요. 소리에 맞춰 한쪽에 5초씩.' },
      { f: 0.4, say: '베개를 아주 조금 뒤통수 쪽으로 올려서 계속해요.' },
      { f: 0.75, say: '턱에 힘 빼고, 어깨도 바닥으로 툭 내려놔요.' },
    ],
  },
  {
    id: 'stickOcc', title: '뒤통수 굴리기', tools: ['stick'], not: ['wave'], pose: 'lie', zone: 'occ', am: 120, pm: 180, min: 60, max: 300, order: { am: 10, pm: 20 }, roll: 5,
    setup: '무릎 세우고 누워서, 웨이브 스틱을 가로로 뒤통수 아래 머리카락 경계선에 대요. 세면 수건을 덮어요.',
    setupKey: 'stick-occ',
    how: ['머리 무게로만', '아주 천천히 좌우로, 한쪽에 5초', '스틱이 굴러가면 수건으로 양옆을 받치기'],
    cues: [
      { f: 0, say: '머리를 천천히 좌우로 굴려요. 한쪽에 5초씩.' },
      { f: 0.5, say: '스틱을 조금 위로, 뒤통수 쪽으로 옮겨서 계속해요.' },
    ],
  },
  {
    id: 'towelOcc', title: '뒤통수 굴리기', tools: [], not: ['wave', 'stick'], pose: 'lie', zone: 'occ', am: 120, pm: 180, min: 60, max: 300, order: { am: 10, pm: 20 }, roll: 5, towel: true,
    setup: '수건을 단단히 말아 뒤통수 아래 머리카락 경계선에 대고 누워요.',
    setupKey: 'towel-occ',
    how: ['머리 무게로만', '아주 천천히 좌우로, 한쪽에 5초'],
    cues: [{ f: 0, say: '머리를 천천히 좌우로 굴려요. 한쪽에 5초씩.' }],
  },
  {
    id: 'waveHold', title: '뭉친 곳에서 머물기', tools: ['wave'], pose: 'lie', zone: 'occ', am: 60, pm: 60, min: 40, max: 120, order: { am: 11, pm: 21 },
    setupKey: 'wave-occ',
    how: ['더 뻐근한 쪽으로 고개를 돌리고 멈추기', '숨 세 번 길게', '시원한 정도까지만, 찌릿하면 바로 풀기'],
    cues: [
      { f: 0, say: '더 뻐근한 쪽으로 고개를 돌리고 멈춰요. 숨을 세 번 길게 내쉬어요.' },
      { f: 0.5, say: '반대쪽으로 천천히 돌려서, 또 숨 세 번.' },
    ],
  },
  {
    id: 'waveFlip', title: '방향 바꿔 굴리기', tools: ['wave'], pose: 'lie', zone: 'occ', am: 0, pm: 120, min: 60, max: 180, order: { pm: 22 }, roll: 5,
    setup: '베개를 돌려서 물결 면이 어깨 쪽을 보게 해요. 자리는 그대로, 뒤통수 아래.',
    how: ['같은 자리, 다른 결로 닿음', '머리 무게로 천천히 좌우', '아픈 쪽에서 조금 더 머물기'],
    cues: [
      { f: 0, say: '다시 천천히 좌우로 굴려요.' },
      { f: 0.6, say: '더 뻐근한 쪽에서 숨 한 번 더 머물러요.' },
    ],
  },

  // ── 누워서: 목
  {
    id: 'comboOcc', title: '뒤통수와 목 1번 사이', tools: ['dana', 'wave'], pose: 'lie', zone: 'occ', am: 0, pm: 120, min: 60, max: 180, order: { pm: 30 },
    setup: '다나손을 웨이브 베개 한쪽 면에 비스듬히 기대 세우고, 뒤통수 바로 아래 오목한 곳에 닿게 누워요.',
    how: ['뒤통수 바로 아래 오목한 곳', '아주 작게 끄덕이기', '그다음 아주 작게 도리도리'],
    cues: [
      { f: 0, say: '턱을 아주 작게 끄덕여요. 예, 예 하듯이. 크게 말고 작게.' },
      { f: 0.5, say: '이번엔 아주 작게 좌우로. 아니요, 아니요.' },
    ],
  },
  {
    id: 'danaMarch', title: '목 한 마디씩', tools: ['dana'], pose: 'lie', zone: 'neck', am: 180, pm: 180, min: 140, max: 280, order: { am: 20, pm: 31 }, march: true,
    setup: '베개는 빼고, 다나손을 뒤통수 바로 아래 목 1번 자리에 대고 누워요. 세면 수건을 덮어요.',
    how: ['머리 무게로만', '안내에 맞춰 한 마디씩 아래로', '고개는 좌우로 살살', '목 가운데는 수건으로 높이 맞추기'],
    cues: [],
  },
  {
    id: 'comboCT', title: '목과 등 경계', tools: ['dana', 'wave'], pose: 'lie', zone: 'ct', am: 90, pm: 120, min: 60, max: 180, order: { am: 21, pm: 32 }, roll: 6,
    setup: '다나손을 웨이브 베개 한쪽 면에 비스듬히 기대서, 목이 끝나고 등이 시작되는 곳(목 7번 아래)에 대요.',
    how: ['목 아래 툭 튀어나온 뼈 바로 밑', '고개는 천천히 좌우로', '내쉴 때마다 어깨를 바닥으로'],
    cues: [
      { f: 0, say: '고개를 천천히 좌우로 굴려요.' },
      { f: 0.5, say: '숨을 내쉴 때마다 어깨를 바닥으로 내려놔요.' },
    ],
  },
  {
    id: 'danaCT', title: '목과 등 경계', tools: ['dana'], not: ['wave'], pose: 'lie', zone: 'ct', am: 90, pm: 120, min: 60, max: 180, order: { am: 21, pm: 32 }, roll: 6,
    setup: '다나손을 목이 끝나고 등이 시작되는 곳(목 7번 아래)에 대요. 머리 밑에 수건을 받쳐 높이를 맞춰요.',
    how: ['목 아래 툭 튀어나온 뼈 바로 밑', '고개는 천천히 좌우로'],
    cues: [{ f: 0, say: '고개를 천천히 좌우로 굴려요.' }, { f: 0.5, say: '내쉴 때마다 어깨를 바닥으로.' }],
  },
  {
    id: 'waveCT', title: '목과 등 경계', tools: ['wave'], not: ['dana'], pose: 'lie', zone: 'ct', am: 90, pm: 120, min: 60, max: 180, order: { am: 21, pm: 32 }, roll: 6,
    setup: '웨이브 베개를 목이 끝나고 등이 시작되는 곳(목 7번 아래)으로 내려요.',
    how: ['목 아래 툭 튀어나온 뼈 바로 밑', '고개는 천천히 좌우로'],
    cues: [{ f: 0, say: '고개를 천천히 좌우로 굴려요.' }, { f: 0.5, say: '내쉴 때마다 어깨를 바닥으로.' }],
  },

  {
    id: 'stickCT', title: '목과 등 경계', tools: ['stick'], not: ['wave', 'dana'], pose: 'lie', zone: 'ct', am: 90, pm: 120, min: 60, max: 180, order: { am: 21, pm: 32 }, roll: 6,
    setup: '웨이브 스틱을 가로로, 목이 끝나고 등이 시작되는 곳(목 7번 아래)에 대고 누워요. 머리 밑엔 수건.',
    how: ['목 아래 툭 튀어나온 뼈 바로 밑', '고개는 천천히 좌우로'],
    cues: [{ f: 0, say: '고개를 천천히 좌우로 굴려요.' }, { f: 0.5, say: '내쉴 때마다 어깨를 바닥으로.' }],
  },
  {
    id: 'towelNeck', title: '목 받치고 쉬기', tools: [], not: ['dana', 'wave'], pose: 'lie', zone: 'neck', am: 0, pm: 120, min: 60, max: 180, order: { pm: 31 }, towel: true,
    setup: '수건을 말아 목 가운데 오목한 곳에 받치고 누워요. 머리는 바닥에 닿을 듯 말 듯.',
    how: ['목 곡선을 수건이 받쳐 줌', '고개를 아주 작게 좌우로', '숨을 길게'],
    cues: [{ f: 0, say: '고개를 아주 작게 좌우로 굴려요. 숨은 길게.' }],
  },

  // ── 누워서: 등 위쪽 · 날개뼈
  {
    id: 'stickBack', title: '등 위쪽 굴리기', tools: ['stick'], pose: 'lie', zone: 'back', am: 120, pm: 180, min: 60, max: 240, order: { am: 30, pm: 40 }, roll: 6, arms: 'cross',
    setup: '웨이브 스틱을 가로로 날개뼈 높이에 두고 누워요. 머리 밑엔 웨이브 베개나 수건. 팔은 가슴 위에 X자로.',
    how: ['스틱은 몸과 직각, 날개뼈 높이', '팔을 X자로 모으면 날개뼈가 벌어져 더 잘 닿음', '몸통을 좌우로 조금씩 굴리기', '허리는 바닥에 편하게'],
    cues: [
      { f: 0, say: '몸통을 천천히 좌우로 굴려요. 날개뼈 안쪽이 스틱에 닿게.' },
      { f: 0.5, move: 6, say: '엉덩이를 살짝 들어서 스틱을 손 한 뼘만큼 아래로 옮겨요.' },
      { f: 0.55, say: '다시 천천히 좌우로.' },
    ],
  },
  {
    id: 'waveT', title: '날개뼈 굴리기', tools: ['wave'], not: ['stick'], pose: 'lie', zone: 'back', am: 90, pm: 150, min: 60, max: 210, order: { am: 30, pm: 40 }, roll: 6, arms: 'cross',
    setup: '웨이브 베개를 가로로 날개뼈 높이에 두고 누워요. 팔은 가슴 위에 X자, 무릎은 세워요.',
    how: ['베개는 몸과 직각, 날개뼈 높이', '몸통을 좌우로 크게, 천천히', '세면 베개 위에 수건'],
    cues: [
      { f: 0, say: '몸통을 천천히 좌우로 굴려요. 할 수 있는 만큼 넓게.' },
      { f: 0.5, move: 6, say: '베개를 조금 아래로 옮겨요.' },
      { f: 0.55, say: '다시 천천히 좌우로.' },
    ],
  },
  {
    id: 'dokeScap', title: '날개뼈 안쪽', tools: ['doke'], notAm: ['stick', 'wave'], pose: 'lie', zone: 'scap', am: 90, pm: 240, min: 60, max: 300, order: { am: 31, pm: 41 },
    setup: '도깨비손을 오른쪽 날개뼈와 척추 사이 위쪽에 두고 누워요. 머리 밑엔 웨이브 베개나 수건.',
    how: ['날개뼈와 척추 사이, 위쪽', '몸을 조금씩 움직여 가장 시원한 점 찾기', '그 점에서 숨 쉬며 머물기', '한 점에 1~2분 넘게 누르지 않기'],
    cues: [
      { f: 0, side: 'R', say: '몸을 아주 조금씩 움직여서 가장 시원한 점을 찾아 머물러요.' },
      { f: 0.25, move: 5, say: '도깨비손을 손가락 두 마디만큼 아래로 옮겨요.' },
      { f: 0.5, side: 'L', move: 8, say: '왼쪽으로 옮겨요. 왼쪽 날개뼈 안쪽 위.' },
      { f: 0.75, move: 5, say: '두 마디만큼 아래로 옮겨요.' },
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

// 단계 안 안내 (초 단위로 바꿈). 다나손 목 1→7번은 칸을 나눠 자동으로.
function stepCues(step, dur) {
  if (step.march) {
    const seg = dur / 7;
    return VERT.map((v, i) => ({ t: Math.round(i * seg), say: i === 0 ? v + '. 고개를 좌우로 살살.' : v + '.', vert: i }));
  }
  return step.cues.map(c => ({ ...c, t: Math.round(c.f * dur) }));
}

const NAVY = '#303C68', WHITE = '#FFFCFA', PINK = '#F8C8C0';
const MODES = ['다크', '라이트'];
const COLOR = {
  다크: { 바탕: NAVY, 글씨: WHITE, 보조: '#B9BBC8', 구분선: '#535D80', 빈자리: '#3E4972' },
  라이트: { 바탕: WHITE, 글씨: NAVY, 보조: '#666E8E', 구분선: '#E2E1E6', 빈자리: '#F0EEF0' },
};
const MAPC = {
  다크: { 땅: '#303C68', 물: '#242E4F', 공원: '#39456F', 길: '#4B557B', '건물 옆면 1': '#3A466F', '건물 옆면 2': '#454F77', '건물 윗면': '#535D81', '건물 테두리': '#5B6487', '먼 곳': '#303C68' },
  라이트: { 땅: '#F5F2F3', 물: '#DCDBE1', 공원: '#EDECEE', 길: '#FFFCFA', '건물 옆면 1': '#E0DFE4', '건물 옆면 2': '#EAE9EB', '건물 윗면': '#FAF7F6', '건물 테두리': '#ECEBED', '먼 곳': '#FFFCFA' },
};
const CSS = { 바탕: 'background', 글씨: 'text', 보조: 'sub', 구분선: 'divider', 빈자리: 'empty' };
const TYPE = [
  ['단어 28', 28, 36, 0, '고른 단어, 고르는 단어'],
  ['제목 20', 20, 32, 0, '펼친 바람, 안내 제목, 약관 제목'],
  ['본문 17', 17, 30, 0, '쓰는 글, 목록, 버튼, 비슷한 단어'],
  ['작은 글씨 15', 15, 24, 0, '뜻, 날짜와 시간과 지역, 짧은 안내, 약관 본문'],
  ['작은 글씨 15 굵게', 15, 24, 1, '약관의 조 제목에만'],
];
const SPACE = [8, 16, 24, 48, 96];
const W = 393, H = 852;

const VAR = {}, STY = {}, HASH = {}, SET = {}, wait = [];
let FONT = [], SYS = [];

const rgb = h => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const solid = (h, a) => ({ type: 'SOLID', color: rgb(h), opacity: a === undefined ? 1 : a });
const paint = (name, a) => {
  const v = VAR[name];
  return figma.variables.setBoundVariableForPaint(solid(v.hex, a), 'color', v.node);
};
const C = (m, k, a) => paint(m + '/' + k, a);
const image = n => {
  if (!HASH[n]) HASH[n] = figma.createImage(figma.base64Decode(IMG[n])).hash;
  return { type: 'IMAGE', scaleMode: 'FILL', imageHash: HASH[n] };
};
const flush = async () => { await Promise.all(wait.splice(0)); };

function put(parent, node, o) {
  parent.appendChild(node);
  o = o || {};
  if (o.x !== undefined) node.x = o.x;
  if (o.y !== undefined) node.y = o.y;
  if (o.fill) node.layoutSizingHorizontal = 'FILL';
  if (o.con) node.constraints = o.con;
  return node;
}
function style(n, o) {
  n.fills = o.fills || [];
  if (o.radius) n.cornerRadius = o.radius;
  if (o.stroke) { n.strokes = [o.stroke]; n.strokeWeight = o.sw || 1; n.strokeAlign = o.sa || 'INSIDE'; }
  if (o.name) n.name = o.name;
  return n;
}
const rect = (w, h, o) => { const n = figma.createRectangle(); n.resize(w, h); return style(n, o); };
const oval = (w, o) => { const n = figma.createEllipse(); n.resize(w, w); return style(n, o); };
function box(n, w, h, o) {
  n.resize(w, h); style(n, o || {}); n.clipsContent = !!(o && o.clip); return n;
}
function flow(n, dir, o) {
  o = o || {};
  n.layoutMode = dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
  style(n, o);
  n.clipsContent = false;
  n.primaryAxisAlignItems = o.main || 'MIN';
  n.counterAxisAlignItems = o.cross || (dir === 'H' ? 'CENTER' : 'MIN');
  if (o.w || o.h) n.resize(o.w || 10, o.h || 10);
  n.layoutSizingHorizontal = o.w ? 'FIXED' : 'HUG';
  n.layoutSizingVertical = o.h ? 'FIXED' : 'HUG';
  const p = o.pad || [0, 0, 0, 0];
  n.paddingTop = p[0]; n.paddingRight = p[1]; n.paddingBottom = p[2]; n.paddingLeft = p[3];
  n.itemSpacing = o.gap || 0;
  if (o.gap && VAR['간격/' + o.gap]) n.setBoundVariable('itemSpacing', VAR['간격/' + o.gap].node);
  return n;
}
const fr = () => figma.createFrame();
function text(s, st, p, o) {
  o = o || {};
  const n = figma.createText(), t = TYPE.find(x => x[0] === st);
  n.fontName = FONT[t[3]];
  n.fontSize = t[1];
  n.lineHeight = { value: t[2], unit: 'PIXELS' };
  n.characters = s;
  n.fills = [p];
  n.name = o.name || (s ? s.slice(0, 14).replace(/\n/g, ' ') : '글');
  if (o.align) n.textAlignHorizontal = o.align;
  if (o.w) { n.resize(o.w, t[2]); n.textAutoResize = 'HEIGHT'; } else n.textAutoResize = 'WIDTH_AND_HEIGHT';
  wait.push(n.setTextStyleIdAsync(STY[st]));
  return n;
}
function sys(s, size, p, o) {
  o = o || {};
  const n = figma.createText();
  n.fontName = SYS[o.bold ? 1 : 0]; n.fontSize = size; n.characters = s; n.fills = [p]; n.name = s;
  if (o.lh) n.lineHeight = { value: o.lh, unit: 'PIXELS' };
  if (o.align) n.textAlignHorizontal = o.align;
  if (o.w) { n.resize(o.w, o.lh || size * 1.4); n.textAutoResize = 'HEIGHT'; }
  return n;
}
const isNavy = p => p.type === 'SOLID' && Math.abs(p.color.r - 48 / 255) < 0.01 && Math.abs(p.color.g - 60 / 255) < 0.01 && Math.abs(p.color.b - 104 / 255) < 0.01;
function tint(node, make) {
  const go = n => {
    for (const k of ['fills', 'strokes']) if (Array.isArray(n[k]) && n[k].some(isNavy)) n[k] = n[k].map(p => (isNavy(p) ? make(p.opacity) : p));
    if (n.children) n.children.forEach(go);
  };
  go(node);
  return node;
}

function prop(c, node, name, kind) {
  const k = c.addComponentProperty(name, kind || 'TEXT', kind === 'BOOLEAN' ? node.visible : node.characters);
  const r = Object.assign({}, node.componentPropertyReferences || {});
  r[kind === 'BOOLEAN' ? 'visible' : 'characters'] = k;
  node.componentPropertyReferences = r;
}
const setProps = (inst, o) => {
  const have = Object.keys(inst.componentProperties), r = {};
  for (const k in o) {
    const f = have.find(x => x === k || x.split('#')[0] === k);
    if (!f) throw new Error(inst.name + '에 속성 없음: ' + k);
    r[f] = o[k];
  }
  inst.setProperties(r);
  return inst;
};
const sub = (inst, name) => {
  const n = inst.findOne(x => x.type === 'INSTANCE' && x.name === name);
  if (!n) throw new Error(inst.name + ' 안에 없음: ' + name);
  return n;
};
function use(name, v, props, nest) {
  const s = SET[name];
  if (!s) throw new Error('컴포넌트 없음: ' + name);
  let c = s;
  if (s.type === 'COMPONENT_SET') {
    c = s.children.find(x => Object.keys(v || {}).every(k => x.variantProperties[k] === String(v[k])));
    if (!c) throw new Error(name + '에 없는 모양: ' + JSON.stringify(v));
  }
  const i = c.createInstance();
  i.name = name;
  if (props) setProps(i, props);
  if (nest) for (const k in nest) setProps(sub(i, k), nest[k]);
  return i;
}
const exposed = [];
const expose = i => { exposed.push(i); return i; };

let penY = 0;
async function set(name, desc, list, cols) {
  const page = figma.currentPage, all = [];
  for (const m of MODES) for (const [v, make] of list) {
    const c = figma.createComponent();
    c.name = [['모드', m]].concat(Object.keys(v).map(k => [k, v[k]])).map(x => x.join('=')).join(', ');
    make(c, m);
    exposed.splice(0).forEach(i => { i.isExposedInstance = true; });
    all.push(c);
  }
  await flush();
  const s = figma.combineAsVariants(all, page);
  s.name = name;
  s.description = desc;
  const n = list.length, k = Math.min(cols || n, n), P = 40, G = 40;
  const cw = Math.max.apply(null, all.map(c => c.width)), rows = Math.ceil(n / k), rh = [];
  for (let r = 0; r < rows; r++) rh.push(Math.max.apply(null, all.filter((c, i) => Math.floor((i % n) / k) === r).map(c => c.height)));
  const half = P * 2 + k * cw + (k - 1) * G;
  all.forEach((c, i) => {
    const j = i % n, r = Math.floor(j / k);
    c.x = (i < n ? 0 : half) + P + (j % k) * (cw + G);
    c.y = P + rh.slice(0, r).reduce((a, b) => a + b + G, 0);
  });
  s.resizeWithoutConstraints(half * 2, P * 2 + rh.reduce((a, b) => a + b, 0) + (rows - 1) * G);
  const st = (h, p) => ({ position: p, color: Object.assign({ a: 1 }, rgb(h)) });
  s.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [st(NAVY, 0), st(NAVY, 0.5), st(WHITE, 0.5), st(WHITE, 1)] }];
  s.strokes = [solid('#D5D5DC')]; s.strokeWeight = 1; s.cornerRadius = 0;
  label(name, desc, 0, penY);
  s.x = 0; s.y = penY + 88;
  penY += 88 + s.height + 120;
  SET[name] = s;
  return s;
}
function label(a, b, x, y) {
  put(figma.currentPage, text(a, '제목 20', C('라이트', '글씨')), { x, y });
  if (b) put(figma.currentPage, text(b, '작은 글씨 15', C('라이트', '보조')), { x, y: y + 36 });
}
const grad = (h, stops) => ({ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: stops.map(s => ({ position: s[0], color: Object.assign({ a: s[1] }, rgb(h)) })) });
const shadow = (h, a, y, r, s) => ({ type: 'DROP_SHADOW', color: Object.assign({ a }, rgb(h)), offset: { x: 0, y }, radius: r, spread: s || 0, visible: true, blendMode: 'NORMAL' });

async function foundation() {
  const names = ['색', '간격', '글씨'];
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if (names.includes(c.name)) c.remove();
  for (const s of await figma.getLocalTextStylesAsync()) if (TYPE.some(t => t[0] === s.name)) s.remove();
  const col = figma.variables.createVariableCollection('색');
  col.renameMode(col.modes[0].modeId, '값');
  const add = (n, h, css) => {
    const v = figma.variables.createVariable(n, col, 'COLOR');
    v.setValueForMode(col.modes[0].modeId, rgb(h));
    v.scopes = ['ALL_FILLS', 'STROKE_COLOR'];
    if (css) v.setVariableCodeSyntax('WEB', css);
    VAR[n] = { node: v, hex: h };
  };
  for (const m of MODES) for (const k in COLOR[m]) add(m + '/' + k, COLOR[m][k], 'var(--' + CSS[k] + ')');
  add('포인트', PINK, 'var(--point)');
  for (const m of MODES) for (const k in MAPC[m]) add('지도 ' + m + '/' + k, MAPC[m][k]);
  const sp = figma.variables.createVariableCollection('간격');
  sp.renameMode(sp.modes[0].modeId, '값');
  for (const n of SPACE) {
    const v = figma.variables.createVariable('간격/' + n, sp, 'FLOAT');
    v.setValueForMode(sp.modes[0].modeId, n);
    v.scopes = ['GAP', 'WIDTH_HEIGHT'];
    v.setVariableCodeSyntax('WEB', 'var(--space-' + n + ')');
    VAR['간격/' + n] = { node: v };
  }
  for (const [n, z, l, b, d] of TYPE) {
    const s = figma.createTextStyle();
    s.name = n; s.fontName = FONT[b]; s.fontSize = z; s.lineHeight = { value: l, unit: 'PIXELS' }; s.description = d;
    STY[n] = s.id;
  }
}

const ICON = [['카메라', 'camera'], ['내 하늘', 'my-sky'], ['설정', 'settings'], ['뒤로', 'back'], ['다음', 'forward'], ['닫기', 'close'], ['다시', 'retake'], ['올리기', 'upload'], ['더 보기', 'more'], ['작은 화살표', 'chevron-small'],
  ['체크 빈', 'check-off'], ['체크 함', 'check-on'], ['올리는 중', 'loading'], ['별 빈', 'star-off'], ['별 채움', 'star-on'], ['비행기 빈', 'plane-off'], ['비행기 채움', 'plane-on'], ['셔터', 'shutter'], ['셔터 판별 중', 'shutter-checking']];
const KEEP = ['check-on', 'plane-on', 'star-on'];
const icons = {};
async function assets() {
  const P = figma.currentPage, L = '라이트';
  let y = 0;
  const head = (a, b) => { label(a, b, 0, y); y += b ? 96 : 64; };
  head('색', '다크와 라이트에 같은 이름이 하나씩 있어요. 복숭아색은 채운 별과 비행기, 체크, 내 위치, 진행 표시에만 써요.');
  for (const m of MODES) {
    Object.keys(COLOR[m]).concat(m === '다크' ? ['포인트'] : []).forEach((k, i) => {
      const n = k === '포인트' ? k : m + '/' + k;
      put(P, rect(120, 80, { fills: [paint(n)], stroke: solid('#D5D5DC'), name: n }), { x: i * 160, y });
      put(P, text(n, '작은 글씨 15', C(L, '글씨')), { x: i * 160, y: y + 88 });
      put(P, text(VAR[n].hex, '작은 글씨 15', C(L, '보조')), { x: i * 160, y: y + 112 });
    });
    y += 168;
  }
  y += 48; head('지도 색', '지도 서비스에 넣을 색이에요.');
  for (const m of MODES) {
    Object.keys(MAPC[m]).forEach((k, i) => {
      const n = '지도 ' + m + '/' + k;
      put(P, rect(120, 48, { fills: [paint(n)], stroke: solid('#D5D5DC'), name: n }), { x: i * 160, y });
      put(P, text(k, '작은 글씨 15', C(L, '글씨')), { x: i * 160, y: y + 56 });
      put(P, text(MAPC[m][k], '작은 글씨 15', C(L, '보조')), { x: i * 160, y: y + 80 });
    });
    y += 136;
  }
  y += 48; head('글씨', '마루 부리 하나로 네 단계만 써요. 굵은 글씨는 약관의 조 제목에만 써요.');
  for (const t of TYPE) {
    put(P, text('하늘과 바람과 별과 시', t[0], C(L, '글씨')), { x: 0, y });
    put(P, text(t[1] + ' / ' + t[2] + '   ' + t[4], '작은 글씨 15', C(L, '보조')), { x: 400, y: y + (t[2] - 24) / 2 });
    y += t[2] + 24;
  }
  y += 48; head('간격', '이 다섯 가지만 써요. 좌우 여백 24, 내용 시작 96, 목록 한 줄 48, 누르는 자리 48.');
  SPACE.forEach((n, i) => {
    put(P, rect(n, 48, { fills: [C(L, '글씨')], name: '간격 ' + n }), { x: i * 160, y });
    put(P, text(String(n), '작은 글씨 15', C(L, '보조')), { x: i * 160, y: y + 56 });
  });
  y += 144; head('아이콘', '24px, 선 굵기 1.8. 별과 비행기는 28px. 하나씩 골라 SVG로 내보낼 수 있어요.');
  ICON.forEach(([n, f], i) => {
    const c = figma.createComponentFromNode(figma.createNodeFromSvg(ASSET[f]));
    c.name = '아이콘/' + n;
    c.fills = []; c.clipsContent = false;
    if (!KEEP.includes(f)) tint(c, a => C(L, '글씨', a));
    if (KEEP.includes(f)) c.children.forEach(k => { const q = k.fills; if (Array.isArray(q) && q.length && q[0].type === 'SOLID' && !isNavy(q[0])) k.fills = [paint('포인트')]; });
    c.exportSettings = [{ format: 'SVG' }];
    put(P, c, { x: (i % 10) * 120, y: y + Math.floor(i / 10) * 144 + (f.startsWith('shutter') ? 0 : 24) });
    put(P, text(n, '작은 글씨 15', C(L, '보조')), { x: (i % 10) * 120, y: y + Math.floor(i / 10) * 144 + 80 });
    icons[n] = c;
  });
  y += 336; head('로고와 앱 아이콘', '앱 아이콘은 바탕과 로고를 나눈 파일도 따로 있어요.');
  let x = 0;
  for (const [n, f, bg] of [['로고 다크', 'logo-dark', NAVY], ['로고 라이트', 'logo-light', WHITE], ['앱 아이콘 다크', 'appicon-dark'], ['앱 아이콘 라이트', 'appicon-light'], ['안드로이드 앱 아이콘 로고', 'android-foreground', NAVY], ['안드로이드 알림 아이콘', 'notification', NAVY]]) {
    const g = figma.createNodeFromSvg(ASSET[f]);
    if (f.startsWith('logo')) {
      const c = figma.createComponentFromNode(g);
      c.name = n; c.fills = []; c.exportSettings = [{ format: 'SVG' }];
      const b = put(P, rect(230, 230, { fills: [solid(bg)], name: '바탕' }), { x, y });
      b.locked = true;
      put(P, c, { x: x + 57, y: y + 25 }); SET[n] = c;
    } else {
      if (f !== 'notification') g.rescale(230 / g.width);
      g.name = n; g.exportSettings = [{ format: 'SVG' }];
      const b = put(P, rect(230, 230, { fills: [solid(bg || '#D5D5DC')], name: '바탕' }), { x, y });
      b.locked = true;
      put(P, g, { x: x + (230 - g.width) / 2, y: y + (230 - g.height) / 2 });
    }
    put(P, text(n, '작은 글씨 15', C(L, '보조')), { x, y: y + 238 });
    x += 280;
  }
  y += 358; head('하늘 사진', '시안용이에요. 출시할 때는 직접 찍은 사진으로 바꿔 주세요.');
  Object.keys(IMG).filter(n => !n.startsWith('지도')).forEach((n, i) => {
    put(P, rect(120, 120, { fills: [image(n)], name: n }), { x: (i % 10) * 144, y: y + Math.floor(i / 10) * 144 });
  });
  await flush();
}

const ic = (n, m, a) => { const i = icons[n].createInstance(); i.name = n; if (!KEEP.includes(ICON.find(x => x[0] === n)[1])) tint(i, o => C(m, '글씨', a === undefined ? o : a)); return i; };
const X = { horizontal: 'MIN', vertical: 'CENTER' }, XR = { horizontal: 'MAX', vertical: 'CENTER' }, XC = { horizontal: 'CENTER', vertical: 'CENTER' }, SC = { horizontal: 'SCALE', vertical: 'SCALE' };

async function components() {
  penY = 0;
  const BTN = [['카메라', '카메라', 'L', 1.1], ['뒤로', '뒤로', 'L', 8.1], ['닫기', '닫기', 'L', 5.1], ['내 하늘', '내 하늘', 'R', 2.1], ['설정', '설정', 'R', 4.1], ['더 보기', '더 보기', 'R', 3.1], ['다음', '다음', 'R', 8.1], ['올리기', '올리기', 'R', 4.1], ['올리기 꺼짐', '올리기', 'R', 4.1, 0.5], ['올리는 중', '올리는 중', 'R', 2.1], ['다시', '다시', 'R', 2.1], ['닫기 오른쪽', '닫기', 'R', 5.1]];
  await set('조작 버튼', '누르는 자리 48. 왼쪽에 놓는 것은 왼쪽 끝에, 오른쪽에 놓는 것은 오른쪽 끝에 그림이 닿아 있어요.', BTN.map(([v, i, s, d, o]) => [{ 모양: v }, (c, m) => {
    box(c, 48, 48);
    const n = put(c, ic(i, m), { x: s === 'L' ? -d : 24 + d, y: 12, con: s === 'L' ? X : XR });
    if (o) n.opacity = o;
  }]), 12);
  await set('글자 버튼', '높이 48. 글자 길이에 맞춰 늘어나요.', ['기본', '꺼짐'].map(s => [{ 상태: s }, (c, m) => {
    flow(c, 'H', { h: 48, pad: [0, 24, 0, 24], fills: [C(m, '글씨')], radius: 24, main: 'CENTER' });
    const t = put(c, text('시작하기', '본문 17', C(m, '바탕')));
    prop(c, t, '글');
    if (s === '꺼짐') c.opacity = 0.5;
  }]));
  await set('로그인 버튼', '지름 56. 애플 로고는 임시라 애플 공식 파일로 바꿔야 해요.', [['구글', 'google'], ['애플', 'apple']].map(([n, f]) => [{ 종류: n }, (c, m) => {
    box(c, 56, 56, { fills: [solid('#FFFFFF')], radius: 28, stroke: m === '라이트' ? solid('#747775') : null });
    const g = figma.createNodeFromSvg(ASSET[f]);
    g.name = n; put(c, g, { x: 16, y: n === '애플' ? 15 : 16, con: XC });
  }]));
  await set('셔터', '지름 72. 하늘인지 보는 동안 테두리에 복숭아색이 돌아요.', [['기본', '셔터'], ['판별 중', '셔터 판별 중'], ['다시 찍기', '다시']].map(([s, i]) => [{ 상태: s }, (c, m) => {
    box(c, 72, 72);
    const n = ic(i, m);
    if (s === '다시 찍기') n.rescale(28 / 24);
    put(c, n, { x: s === '다시 찍기' ? 22 : 0, y: s === '다시 찍기' ? 22 : 0, con: XC });
  }]));
  await set('별', '누르면 채워져요. 크기는 같아요.', ['빈', '채움'].map(s => [{ 상태: s }, (c, m) => { box(c, 28, 28); put(c, ic('별 ' + s, m), { x: 0, y: 0 }); }]));
  await set('비행기', '바람이 하나라도 오면 채워지고, 안 읽은 바람이 있으면 왼쪽 위에 점이 떠요.', ['빈', '채움', '안 읽음'].map(s => [{ 상태: s }, (c, m) => {
    box(c, 28, 28);
    put(c, ic(s === '빈' ? '비행기 빈' : '비행기 채움', m), { x: 0, y: 0 });
    if (s === '안 읽음') put(c, oval(8, { fills: [C(m, '글씨')], name: '안 읽음' }), { x: 2, y: -3 });
  }]));
  await set('별과 바람', '단어 오른쪽에 놓여요. 안의 별과 비행기 상태를 따로 바꿀 수 있어요.', ['남의 하늘', '내 하늘'].map(s => [{ 종류: s }, (c, m) => {
    flow(c, 'H', { gap: 24 });
    const mine = s === '내 하늘';
    put(c, expose(use('비행기', { 모드: m, 상태: mine ? '채움' : '빈' })));
    const g = put(c, flow(fr(), 'H', { gap: 8, name: '별' }));
    if (mine) prop(c, put(g, text('12', '작은 글씨 15', C(m, '글씨'), { name: '별 수' })), '별 수');
    put(g, expose(use('별', { 모드: m, 상태: mine ? '채움' : '빈' })));
  }]));
  await set('큰 하늘', '3:4. 사진은 채우기만 바꾸면 돼요.', ['사진', '카메라 꺼짐'].map(s => [{ 상태: s }, (c, m) => box(c, W, 524, { fills: s === '사진' ? [image('3대4 022')] : [C(m, '빈자리')] })]));
  await set('작은 하늘', '3:4, 84×112. 쓰는 화면과 고르는 화면의 왼쪽 위.', [[{ 크기: '84' }, c => box(c, 84, 112, { fills: [image('3대4 022')] })]]);
  const cell = (W - 4) / 3;
  await set('격자 칸', '세 칸씩, 사이 2.', ['사진', '안 읽은 바람', '빈 첫 칸'].map(s => [{ 상태: s }, (c, m) => {
    box(c, cell, cell, { fills: s === '빈 첫 칸' ? [C(m, '빈자리')] : [image('정사각 022')] });
    if (s === '안 읽은 바람') put(c, oval(8, { fills: [C(m, '글씨')], stroke: C(m, '바탕'), sw: 2, sa: 'OUTSIDE', name: '안 읽음' }), { x: cell - 18, y: 10, con: { horizontal: 'MAX', vertical: 'MIN' } });
    if (s === '빈 첫 칸') put(c, ic('카메라', m), { x: (cell - 24) / 2, y: (cell - 24) / 2, con: XC });
  }]));
  await set('지도 하늘', '겹친 사진은 뒤로 비껴 보여요. 크기는 멀고 가까움에 따라 늘리거나 줄여요.', [1, 2, 3].map(k => [{ 장수: k }, (c, m) => {
    const e = 5 * (k - 1), sh = m === '다크' ? shadow('#0A0E22', 0.55, 8, 18, -4) : shadow(NAVY, 0.35, 8, 18, -4);
    box(c, 52 + e, 52 + e);
    for (let i = k - 1; i >= 0; i--) {
      const r = put(c, rect(52, 52, { fills: [image(['정사각 012c', '정사각 101', '정사각 087'][i])], name: '하늘 ' + (i + 1) }), { x: i * 5, y: e - i * 5, con: SC });
      r.effects = [sh];
    }
  }]));
  await set('내 위치', '위치를 끄면 나오지 않아요.', [[{ 크기: '12' }, (c, m) => {
    box(c, 52, 52);
    put(c, oval(52, { fills: [paint('포인트', 0.25)], name: '번짐' }), { x: 0, y: 0 });
    put(c, oval(12, { fills: [paint('포인트')], stroke: C(m, '바탕'), sw: 2.5, sa: 'OUTSIDE', name: '점' }), { x: 20, y: 20 });
  }]]);
  await set('하늘 정보', '단어, 뜻, 구분선, 날짜와 시간과 지역(구까지만). 해외 화면에서만 뜻 앞에 발음이 붙어요.', ['한국어', '해외'].map(s => [{ 언어: s }, (c, m) => {
    flow(c, 'V', { w: 345, gap: 16 });
    const a = put(c, flow(fr(), 'V', { gap: 8, name: '단어와 뜻' }), { fill: 1 });
    const r = put(a, flow(fr(), 'H', { name: '단어 줄' }), { fill: 1 });
    prop(c, put(r, text('야속하다', '단어 28', C(m, '글씨'), { name: '단어' }), { fill: 1 }), '단어');
    put(r, expose(use('별과 바람', { 모드: m, 종류: '남의 하늘' })));
    if (s === '해외') {
      const q = put(a, flow(fr(), 'H', { name: '발음과 뜻' }), { fill: 1 });
      prop(c, put(q, text('yasokada · ', '작은 글씨 15', C(m, '보조'), { name: '발음' })), '발음');
      prop(c, put(q, text('to feel coldly treated', '작은 글씨 15', C(m, '글씨'), { name: '뜻' }), { fill: 1 }), '뜻');
    } else prop(c, put(a, text(DICT.야속하다, '작은 글씨 15', C(m, '글씨'), { name: '뜻' }), { fill: 1 }), '뜻');
    put(c, rect(345, 1, { fills: [C(m, '구분선')], name: '구분선' }), { fill: 1 });
    const d = put(c, flow(fr(), 'H', { gap: 8, name: '때와 곳' }));
    const v = s === '해외' ? ['Dec 28', '18:02', 'Seongdong-gu'] : ['12월 28일', '18:02', '성동구'];
    ['날짜', '시간', '지역'].forEach((n, i) => prop(c, put(d, text(v[i], '작은 글씨 15', C(m, '보조'), { name: n })), n));
  }]));
  const PK = [];
  for (const z of ['큰', '작은']) for (const s of ['기본', '고름', '안 고름']) PK.push([{ 크기: z, 상태: s }, (c, m) => {
    flow(c, 'V', { pad: [0, 0, z === '큰' ? 4 : 0, 0] });
    prop(c, put(c, text('야속하다', z === '큰' ? '단어 28' : '본문 17', C(m, s === '안 고름' ? '보조' : '글씨'))), '단어');
    if (s === '고름') { c.strokes = [C(m, '글씨')]; c.strokeAlign = 'INSIDE'; c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0; c.strokeBottomWeight = 1.3; }
  }]);
  await set('고르는 단어', '고른 단어에만 밑줄이 생기고 나머지는 보조색이 돼요.', PK, 3);
  await set('스위치', '', ['켬', '끔'].map(s => [{ 상태: s }, (c, m) => {
    box(c, 38, 22, { fills: [C(m, s === '켬' ? '글씨' : '구분선')], radius: 11 });
    put(c, oval(16, { fills: [C(m, '바탕')], name: '손잡이' }), { x: s === '켬' ? 19 : 3, y: 3 });
  }]));
  await set('체크', '', ['빈', '함'].map(s => [{ 상태: s }, (c, m) => {
    box(c, 24, 24);
    const i = icons['체크 ' + s].createInstance(); i.name = '체크';
    if (s === '빈') tint(i, a => C(m, '보조', a));
    put(c, i, { x: 0, y: 0 });
  }]));
  await set('둘 중 하나', '', ['왼쪽', '오른쪽'].map(s => [{ 고름: s }, (c, m) => {
    flow(c, 'H', { gap: 24 });
    ['왼쪽', '오른쪽'].forEach((n, i) => put(c, expose(use('고르는 단어', { 모드: m, 크기: '작은', 상태: n === s ? '고름' : '안 고름' }, { 단어: ['다크', '라이트'][i] }))).name = n);
  }]));
  await set('목록 한 줄', '높이 48, 너비 345.', ['글자', '흐린 글자', '둘 중 하나', '스위치', '체크'].map(s => [{ 종류: s }, (c, m) => {
    flow(c, 'H', { w: 345, h: 48, gap: 16 });
    if (s === '체크') put(c, expose(use('체크', { 모드: m, 상태: '빈' })));
    prop(c, put(c, text('공지사항', '본문 17', C(m, s === '흐린 글자' ? '보조' : '글씨'), { name: '글' }), { fill: 1 }), '글');
    if (s === '둘 중 하나') put(c, expose(use('둘 중 하나', { 모드: m, 고름: m === '다크' ? '왼쪽' : '오른쪽' })));
    if (s === '스위치') put(c, expose(use('스위치', { 모드: m, 상태: '켬' })));
    if (s === '체크') { const g = icons['작은 화살표'].createInstance(); g.name = '화살표'; tint(g, a => C(m, '보조', a)); prop(c, put(c, g), '화살표', 'BOOLEAN'); }
  }]), 3);
  await set('하늘이 있는 줄', '막은 바람 목록. 높이 56.', [[{ 너비: '345' }, (c, m) => {
    flow(c, 'H', { w: 345, h: 56, gap: 16 });
    put(c, rect(56, 56, { fills: [image('정사각 022')], name: '하늘' }));
    prop(c, put(c, text('12월 21일', '본문 17', C(m, '글씨'), { name: '날짜' }), { fill: 1 }), '날짜');
    prop(c, put(c, text('풀기', '본문 17', C(m, '글씨'), { name: '버튼' })), '버튼');
  }]]);
  await set('날짜가 있는 줄', '공지사항 목록.', [[{ 너비: '345' }, (c, m) => {
    flow(c, 'V', { w: 345 });
    prop(c, put(c, text('서버 점검 안내', '본문 17', C(m, '글씨'), { name: '제목' }), { fill: 1 }), '제목');
    prop(c, put(c, text('1월 5일', '작은 글씨 15', C(m, '보조'), { name: '날짜' }), { fill: 1 }), '날짜');
  }]]);
  await set('글 쓰는 칸', '커서와 밑줄은 글씨색. 글이 길면 위가 흐려지며 올라가요.', ['빈', '쓰는 중', '길 때', '보낼 수 없는 말'].map(s => [{ 상태: s }, (c, m) => {
    if (s === '빈') { box(c, 345, 30); put(c, rect(2, 20, { fills: [C(m, '글씨')], name: '커서' }), { x: 0, y: 5 }); return; }
    if (s === '길 때') {
      flow(c, 'V', { w: 345, h: 216, main: 'MAX' }); c.clipsContent = true;
      prop(c, put(c, text(LONG + '|', '본문 17', C(m, '글씨'), { name: '글' }), { fill: 1 }), '글');
      const f = put(c, rect(345, 48, { fills: [grad(COLOR[m].바탕, [[0, 1], [1, 0]])], name: '흐림' }));
      f.layoutPositioning = 'ABSOLUTE'; f.x = 0; f.y = 0;
      return;
    }
    flow(c, 'V', { w: 345 });
    if (s === '쓰는 중') prop(c, put(c, text('퇴근길에 한 정거장 먼저 내려서 걸었다.|', '본문 17', C(m, '글씨'), { name: '글' }), { fill: 1 }), '글');
    else {
      const a = '구름 예쁘네요. ', b = '연락처 좀 주세요 010 0000 0000', t = put(c, text(a + b, '본문 17', C(m, '글씨'), { name: '글' }), { fill: 1 });
      wait.push(Promise.resolve().then(() => t.setRangeTextDecoration(a.length, a.length + b.length, 'UNDERLINE')));
    }
  }]), 4);
  await set('글 쓰기 줄', '자판 바로 위. 높이 48.', ['아이콘', '글자 버튼'].map(s => [{ 오른쪽: s }, (c, m) => {
    box(c, 345, 48);
    put(c, expose(use('조작 버튼', { 모드: m, 모양: s === '아이콘' ? '뒤로' : '닫기' })), { x: 0, y: 0, con: X }).name = '왼쪽 버튼';
    if (s === '아이콘') {
      const g = put(c, flow(fr(), 'H', { w: 249, h: 48, main: 'CENTER', name: '가운데' }), { x: 48, y: 0, con: { horizontal: 'STRETCH', vertical: 'CENTER' } });
      prop(c, put(g, text('글은 지워지고 시만 남아요', '작은 글씨 15', C(m, '보조'), { name: '안내' })), '안내');
      put(c, expose(use('조작 버튼', { 모드: m, 모양: '다음' })), { x: 297, y: 0, con: XR }).name = '오른쪽 버튼';
    } else {
      const g = put(c, flow(fr(), 'H', { w: 249, h: 48, main: 'MAX', name: '오른쪽' }), { x: 96, y: 0, con: { horizontal: 'STRETCH', vertical: 'CENTER' } });
      put(g, expose(use('글자 버튼', { 모드: m, 상태: '기본' }, { 글: '바람 보내기' })));
    }
  }]));
  await set('가운데 안내', '', ['한 줄', '제목과 설명'].map(s => [{ 종류: s }, (c, m) => {
    flow(c, 'V', { w: 345, gap: 8 });
    prop(c, put(c, text(s === '한 줄' ? '하늘이 보이지 않아요' : '신고했어요', s === '한 줄' ? '본문 17' : '제목 20', C(m, '글씨'), { align: 'CENTER', name: '글' }), { fill: 1 }), '글');
    if (s !== '한 줄') prop(c, put(c, text('이 하늘은 이제 보이지 않아요', '작은 글씨 15', C(m, '보조'), { align: 'CENTER', name: '설명' }), { fill: 1 }), '설명');
  }]));
  await set('점 세 개 메뉴', '한 줄 48. 왼쪽 설명은 켜고 끌 수 있어요.', [1, 2, 3].map(k => [{ 줄: k }, (c, m) => {
    flow(c, 'V', { w: 345 });
    for (let i = 1; i <= k; i++) {
      const r = put(c, flow(fr(), 'H', { w: 345, h: 48, main: 'MAX', name: '줄 ' + i }), { fill: 1 });
      if (i === 1) {
        const t = put(r, text('별과 바람도 함께 지워져요', '작은 글씨 15', C(m, '보조'), { name: '설명' }), { fill: 1 });
        prop(c, t, '설명'); prop(c, t, '설명 보기', 'BOOLEAN');
      }
      prop(c, put(r, text(['신고하기', '이 사람 바람 막기', '지우기'][i - 1], '본문 17', C(m, '글씨'), { name: '줄 ' + i })), '줄 ' + i);
    }
  }]));
  await set('바람 넘김 표시', '', [1, 2, 3].map(k => [{ 지금: k }, (c, m) => {
    flow(c, 'H', { gap: 8 });
    for (let i = 1; i <= 3; i++) put(c, rect(14, 2, { fills: [C(m, '글씨', i === k ? 1 : 0.28)], radius: 1, name: String(i) }));
  }]));
  await set('약관 조', '제목만 굵게.', [[{ 너비: '345' }, (c, m) => {
    flow(c, 'V', { w: 345, gap: 8 });
    prop(c, put(c, text('제1조 목적', '작은 글씨 15 굵게', C(m, '글씨'), { name: '제목' }), { fill: 1 }), '제목');
    prop(c, put(c, text(TERMS[0][1], '작은 글씨 15', C(m, '글씨'), { name: '본문' }), { fill: 1 }), '본문');
  }]]);
  await set('아래 조작 줄', '화면 아래에서 48 위, 높이 72. 왼쪽과 오른쪽은 켜고 끌 수 있고 안의 버튼 모양을 바꿀 수 있어요.', ['없음', '셔터', '글자 버튼', '안내'].map(s => [{ 가운데: s }, (c, m) => {
    box(c, 345, 72);
    if (s !== '없음') {
      const g = put(c, flow(fr(), 'H', { w: 345, h: 72, main: 'CENTER', name: '가운데' }), { x: 0, y: 0, con: { horizontal: 'STRETCH', vertical: 'CENTER' } });
      if (s === '셔터') put(g, expose(use('셔터', { 모드: m, 상태: '기본' })));
      if (s === '글자 버튼') put(g, expose(use('글자 버튼', { 모드: m, 상태: '기본' })));
      if (s === '안내') prop(c, put(g, text('인터넷이 끊겼어요', '작은 글씨 15', C(m, '보조'), { name: '안내' })), '안내');
    }
    const a = put(c, expose(use('조작 버튼', { 모드: m, 모양: '뒤로' })), { x: 0, y: 12, con: X }); a.name = '왼쪽 버튼'; prop(c, a, '왼쪽', 'BOOLEAN');
    const b = put(c, expose(use('조작 버튼', { 모드: m, 모양: '다음' })), { x: 297, y: 12, con: XR }); b.name = '오른쪽 버튼'; prop(c, b, '오른쪽', 'BOOLEAN');
  }]), 2);
  await set('지도 바탕', '자리만 잡아 둔 그림이에요. 실제 지도는 지도 서비스에 지도 색을 넣어 그려요.', ['기본', '가까이', '넓게'].map(z => [{ 확대: z }, (c, m) => {
    box(c, W, H, { fills: [image('지도 ' + m + ' ' + z)], clip: 1 });
    const b = COLOR[m].바탕;
    put(c, rect(W, H, { fills: [grad(b, z === '넓게' ? [[0, 1], [0.12, 1], [0.3, 0], [0.76, 0], [0.91, 0.94], [1, 1]] : [[0, 1], [0.03, 1], [0.17, 0], [0.76, 0], [0.91, 0.94], [1, 1]])], name: '흐림' }), { x: 0, y: 0 });
  }]));
  await set('아래 흐림', '목록과 긴 글이 조작 줄 뒤로 지나갈 때.', [[{ 높이: '852' }, (c, m) => box(c, W, H, { fills: [grad(COLOR[m].바탕, [[0, 0], [0.74, 0], [0.9, 0.96], [1, 1]])] })]]);

  const SB = ASSET['status'];
  await set('시스템/상태 막대', '휴대폰이 그려요. 자리 확인용.', [[{ 크기: '393' }, (c, m) => {
    box(c, W, 54);
    put(c, sys('9:41', 16, C(m, '글씨'), { bold: 1, lh: 24 }), { x: 38, y: 19 });
    const g = tint(figma.createNodeFromSvg(SB), a => C(m, '글씨', a)); g.name = '신호와 배터리'; put(c, g, { x: 297, y: 24 });
  }]]);
  await set('시스템/자판', '휴대폰이 그려요. 자리 확인용.', [[{ 크기: '336' }, (c, m) => {
    const d = m === '다크', key = d ? '#595F86' : '#FFFFFF', k2 = d ? '#454F78' : '#D5D5DC';
    box(c, W, 336, { fills: [solid(d ? '#252F51' : '#E6E5E8')], clip: 1 });
    [['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ'.split(''), 3], ['ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'.split(''), 22], ['⇧', 'ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ', '⌫'], ['123', ' ', '⏎']].forEach((r, j) => {
      const ks = Array.isArray(r[0]) ? r[0] : r, p = Array.isArray(r[0]) ? r[1] : 3;
      const wt = k => (k === ' ' ? 5 : '⇧⌫⏎123'.includes(k) ? 1.35 : 1), u = (W - p * 2 - (ks.length - 1) * 6) / ks.reduce((a, k) => a + wt(k), 0);
      let x = p;
      ks.forEach(k => {
        const w = u * wt(k), q = put(c, flow(fr(), 'H', { w, h: 42, main: 'CENTER', fills: [solid(wt(k) === 1.35 ? k2 : key)], radius: 5, name: '자판 ' + k }), { x, y: 10 + j * 54 });
        if (k !== ' ') put(q, sys(k, wt(k) === 1.35 ? 16 : 20, C(m, '글씨')));
        x += w + 6;
      });
    });
  }]]);
  await set('시스템/결제창', '앱 마켓이 그려요. 자리 확인용.', [[{ 크기: '377' }, (c, m) => {
    const d = m === '다크', f = solid(d ? '#FFFFFF' : '#1A1B23');
    box(c, 377, 162, { fills: [solid(d ? '#2A2B30' : '#FFFFFF')], radius: 36 });
    const g = figma.createNodeFromSvg(ASSET['appicon-dark']); g.rescale(52 / g.width); g.cornerRadius = 12; g.clipsContent = true; g.name = '앱 아이콘'; put(c, g, { x: 24, y: 28 });
    put(c, sys('바람', 16, f, { lh: 24 }), { x: 90, y: 30 });
    put(c, sys('하늘과 바람과 별과 시', 13, solid(d ? '#FFFFFF' : '#1A1B23', 0.6), { lh: 20 }), { x: 90, y: 56 });
    put(c, sys('₩1,100', 16, f, { bold: 1, lh: 24, w: 100, align: 'RIGHT' }), { x: 253, y: 42 });
    const b = put(c, flow(fr(), 'H', { w: 329, h: 50, main: 'CENTER', fills: [solid('#0A7AFF')], radius: 25, name: '구입' }), { x: 24, y: 96 });
    put(b, sys('구입', 16, solid('#FFFFFF')));
  }]]);
  await set('시스템/알림', '휴대폰이 그려요. 자리 확인용.', [[{ 크기: '373' }, c => {
    const f = solid('#1A1B23');
    box(c, 373, 72, { fills: [solid('#F5F6FA', 0.82)], radius: 24 });
    const g = figma.createNodeFromSvg(ASSET['appicon-dark']); g.rescale(42 / g.width); g.cornerRadius = 10; g.clipsContent = true; g.name = '앱 아이콘'; put(c, g, { x: 14, y: 15 });
    put(c, sys('하늘과 바람과 별과 시', 15, f, { bold: 1, lh: 20 }), { x: 68, y: 16 });
    put(c, sys('바람이 불어왔어요', 15, f, { lh: 20 }), { x: 68, y: 36 });
    put(c, sys('지금', 13, solid('#1A1B23', 0.55), { lh: 20 }), { x: 333, y: 14 });
  }]]);
}

const LONG = '퇴근길에 한 정거장 먼저 내려서 걸었다. 하늘이 온통 분홍색이었다.\n낮에 들은 말 때문에 종일 화가 났는데, 걷다 보니 화가 난 게 아니라 알아주길 바랐던 것 같다.\n처음 이 동네로 이사 왔을 때도 이 길을 자주 걸었다. 그때는 모르는 가게뿐이었는데 이제는 어디 불이 먼저 꺼지는지도 안다.\n집에 거의 다 왔는데 들어가기 아쉬워서 한 바퀴 더 돌았다. 분홍색은 금방 없어지고 달만 남았다. 내일은 먼저 말을 꺼내 볼까 한다.';
const DIARY = LONG.split('\n').slice(0, 2).join('\n');
const SQ = '022 042 089 094 023 067 010 091 007 108 049 058 070 101 030 087 012c 043 070 023 108'.split(' ');

function screens(m) {
  const S = {}, d = m === '다크', M = { 모드: m };
  const v = o => Object.assign({}, M, o);
  const sbar = (f, over) => { put(f, use('시스템/상태 막대', { 모드: over ? '다크' : m }), { x: 0, y: 0 }); return f; };
  const mk = (name, fn, over) => { const f = figma.createFrame(); box(f, W, H, { fills: [C(m, '바탕')], clip: 1, name: m + ' / ' + name }); fn(f); sbar(f, over); S[name] = f; };
  const bar = (f, l, r, c, t) => {
    const i = use('아래 조작 줄', v({ 가운데: c || '없음' }));
    if (l) setProps(sub(i, '왼쪽 버튼'), { 모양: l });
    if (r) setProps(sub(i, '오른쪽 버튼'), { 모양: r });
    const p = { 왼쪽: !!l, 오른쪽: !!r };
    if (c === '안내') p.안내 = t;
    setProps(i, p);
    if (c === '셔터') setProps(sub(i, '셔터'), { 상태: t || '기본' });
    if (c === '글자 버튼') setProps(sub(i, '글자 버튼'), typeof t === 'string' ? { 글: t } : t);
    return put(f, i, { x: 24, y: 732 });
  };
  const sky = (f, n) => { const i = use('큰 하늘', v({ 상태: '사진' })); if (n && n !== '3대4 022') i.fills = [image(n)]; return put(f, i, { x: 0, y: 0 }); };
  const small = (f, n) => { const i = use('작은 하늘', M); if (n) i.fills = [image(n)]; return put(f, i, { x: 24, y: 96 }); };
  const info = (f, o) => {
    const i = use('하늘 정보', v({ 언어: o.en ? '해외' : '한국어' }), o.p);
    if (o.mine) setProps(sub(i, '별과 바람'), { 종류: '내 하늘' });
    if (o.plane) setProps(sub(i, '비행기'), { 상태: o.plane });
    if (o.star) setProps(sub(i, '별'), { 상태: o.star });
    return put(f, i, { x: 24, y: 548 });
  };
  const OTHER = { p: { 단어: '홀가분하다', 뜻: DICT['홀가분하다'], 날짜: '12월 28일', 시간: '07:58', 지역: '마포구' } };
  const MINE = pl => ({ mine: 1, plane: pl, p: { 단어: '야속하다', 뜻: DICT['야속하다'], 날짜: '12월 18일', 시간: '18:02', 지역: '성동구' } });
  const other = (o) => f => { sky(f, '3대4 012c'); info(f, Object.assign({}, OTHER, o || {})); };
  const mine = pl => f => { sky(f); info(f, MINE(pl)); };
  const row = (f, y, kind, t, more) => { const i = use('목록 한 줄', v({ 종류: kind }), { 글: t }); if (more) more(i); return put(f, i, { x: 24, y }); };
  const menu = (f, L, desc) => {
    const p = { '설명 보기': !!desc }; if (desc) p.설명 = desc; L.forEach((t, i) => { p['줄 ' + (i + 1)] = t; });
    return put(f, use('점 세 개 메뉴', v({ 줄: L.length }), p), { x: 24, y: 724 - 48 * L.length });
  };
  const msg = (f, y, t, s) => put(f, use('가운데 안내', v({ 종류: s ? '제목과 설명' : '한 줄' }), s ? { 글: t, 설명: s } : { 글: t }), { x: 24, y });
  const pins = (f, L) => L.forEach(([x, y, s, ns]) => {
    const i = use('지도 하늘', v({ 장수: ns.length }));
    ns.forEach((n, q) => { i.findOne(z => z.name === '하늘 ' + (q + 1)).fills = [image('정사각 ' + n)]; });
    i.rescale(s / 52);
    put(f, i, { x: x - s / 2, y: y - i.height });
  });
  const map = (f, z, L, me) => { put(f, use('지도 바탕', v({ 확대: z })), { x: 0, y: 0 }); if (me) put(f, use('내 위치', M), { x: 204 - 20, y: me - 20 }); pins(f, L); bar(f, '카메라', '내 하늘'); };
  const grid = (f, ns, dot) => ns.forEach((n, i) => {
    const c = (W - 4) / 3, q = use('격자 칸', v({ 상태: dot && !i ? '안 읽은 바람' : '사진' }));
    q.fills = [image('정사각 ' + n)];
    put(f, q, { x: (i % 3) * (c + 2), y: 64 + Math.floor(i / 3) * (c + 2) });
  });
  const write = (f, st, t, right, note, pic) => {
    small(f, pic);
    put(f, use('글 쓰는 칸', v({ 상태: st }), t && st !== '보낼 수 없는 말' ? { 글: t } : null), { x: 24, y: 232 });
    if (right === '바람') put(f, use('글 쓰기 줄', v({ 오른쪽: '글자 버튼' })), { x: 24, y: 456 });
    else { const i = use('글 쓰기 줄', v({ 오른쪽: '아이콘' }), { 안내: note }); if (right) setProps(sub(i, '오른쪽 버튼'), { 모양: right }); put(f, i, { x: 24, y: 456 }); }
    put(f, use('시스템/자판', M), { x: 0, y: H - 336 });
  };
  const words = (f, sel, l, r, c, t) => {
    small(f);
    if (sel) put(f, text(DICT[sel], '본문 17', C(m, '글씨'), { w: 345, name: '뜻' }), { x: 24, y: 232 });
    const st = w => (w === sel ? '고름' : sel ? '안 고름' : '기본');
    ['서운하다', '속상하다', '누그러지다'].forEach((w, i) => put(f, use('고르는 단어', v({ 크기: '큰', 상태: st(w) }), { 단어: w }), { x: 24, y: 286 + i * 56 + 8 }));
    const g = put(f, flow(fr(), 'H', { w: 345, gap: 24, name: '비슷한 단어' }), { x: 24, y: 478 });
    g.layoutWrap = 'WRAP'; g.counterAxisSpacing = 16; g.layoutSizingVertical = 'HUG';
    ['섭섭하다', '야속하다', '고깝다', '아쉽다', '시원섭섭하다', '토라지다'].forEach(w => put(g, use('고르는 단어', v({ 크기: '작은', 상태: st(w) }), { 단어: w })));
    bar(f, l, r, c, t);
  };

  mk('첫 화면', f => {
    put(f, rect(W, H, { fills: [image('첫 화면 임시 ' + m)], name: '첫 화면 하늘 (임시)' }), { x: 0, y: 0 });
    const g = put(f, flow(fr(), 'H', { w: W, gap: 8, main: 'CENTER', name: '때와 곳' }), { x: 0, y: 84 });
    put(g, text('06:47', '작은 글씨 15', C(m, '글씨'))); put(g, text('성동구', '작은 글씨 15', C(m, '글씨')));
    put(f, SET['로고 ' + m].createInstance(), { x: (W - 116) / 2, y: 306 });
    const l = put(f, flow(fr(), 'H', { w: W, h: 56, gap: 24, main: 'CENTER', name: '로그인' }), { x: 0, y: 692 });
    ['구글', '애플'].forEach(n => put(l, use('로그인 버튼', v({ 종류: n }))));
  });
  const agree = y => f => {
    const ck = (yy, t, go) => row(f, yy, '체크', t, i => { setProps(i, { 화살표: !!go }); if (y) setProps(sub(i, '체크'), { 상태: '함' }); });
    ck(96, '모두 동의');
    put(f, rect(345, 1, { fills: [C(m, '구분선')], name: '구분선' }), { x: 24, y: 152 });
    ck(161, '만 14세 이상이에요'); ck(209, '이용약관', 1);
    put(f, text('사진을 올릴 때만 필요해요', '작은 글씨 15', C(m, '보조')), { x: 24, y: 281 });
    ck(305, '위치기반서비스 이용약관', 1); ck(353, '사진과 글을 AI에 전달', 1);
    const t = put(f, text('개인정보 처리방침', '작은 글씨 15', C(m, '보조'), { w: 345, align: 'CENTER' }), { x: 24, y: 692 });
    t.textDecoration = 'UNDERLINE';
    bar(f, '', '', '글자 버튼', { 글: '시작하기', 상태: y ? '기본' : '꺼짐' });
  };
  mk('처음 가입할 때', agree(0)); mk('모두 동의하면', agree(1));

  const P1 = [[306, 190, 40, ['049']], [108, 226, 44, ['012c', '101']], [270, 352, 52, ['058', '108', '087']], [64, 392, 54, ['089']], [318, 618, 64, ['067', '010']], [128, 694, 70, ['030', '094', '007']]];
  mk('지도', f => map(f, '기본', P1, 456));
  mk('지도를 확대하면', f => map(f, '가까이', [[300, 214, 82, ['058']], [94, 258, 84, ['012c']], [318, 424, 90, ['087']], [82, 470, 92, ['101']], [290, 652, 102, ['030']], [92, 672, 104, ['094']]], 522));
  mk('근처에 하늘이 없을 때', f => map(f, '넓게', [[318, 232, 42, ['049']], [70, 286, 46, ['089']]], 396));
  mk('위치를 껐을 때', f => map(f, '넓게', [[250, 204, 32, ['049']], [118, 222, 34, ['091', '010']], [332, 262, 37, ['089']], [190, 296, 40, ['012c', '101', '087']], [66, 330, 41, ['023']], [290, 380, 45, ['058', '108']], [140, 436, 48, ['042', '070', '010']], [330, 520, 52, ['067']], [72, 566, 54, ['007', '094']], [226, 640, 58, ['030', '094', '007']]]));
  mk('겹친 하늘을 누르면', f => { grid(f, '030 094 007 091 070 023 043 101'.split(' ')); bar(f, '닫기'); });

  mk('하늘', f => { other()(f); bar(f, '닫기', '더 보기'); }, 1);
  mk('별을 누르면', f => { other({ star: '채움' })(f); bar(f, '닫기', '더 보기'); }, 1);
  mk('점 세 개를 누르면', f => { other()(f); menu(f, ['신고하기']); bar(f, '', '닫기 오른쪽'); }, 1);
  mk('해외에서', f => { sky(f); info(f, { en: 1, p: { 단어: '야속하다', 발음: EN.야속하다[0] + ' · ', 뜻: EN.야속하다[1] } }); bar(f, '닫기', '더 보기'); }, 1);
  mk('하늘 신고', f => { small(f, '3대4 012c'); ['하늘이 아니에요', '사람이나 집이 보여요', '불쾌해요', '광고예요', '다른 이유예요'].forEach((t, i) => row(f, 232 + i * 48, '글자', t)); bar(f, '닫기'); });
  mk('신고한 뒤', f => { msg(f, 372, '신고했어요', '이 하늘은 이제 보이지 않아요'); bar(f, '닫기'); });

  const WIND = '출근길에 저도 이 구름 봤어요.\n찍어줘서 고마워요.';
  const note = (f, t) => put(f, text(t, '작은 글씨 15', C(m, '보조'), { w: 345, align: 'RIGHT' }), { x: 24, y: 408 });
  mk('바람 쓰기', f => write(f, '쓰는 중', WIND + '|', '바람', '', '3대4 012c'));
  mk('결제창', f => { small(f, '3대4 012c'); put(f, use('글 쓰는 칸', v({ 상태: '쓰는 중' }), { 글: WIND }), { x: 24, y: 232 }); put(f, rect(W, H, { fills: [solid('#0A0E22', 0.45)], name: '어둡게' }), { x: 0, y: 0 }); put(f, use('시스템/결제창', M), { x: 8, y: 682 }); });
  mk('결제하지 못했을 때', f => { write(f, '쓰는 중', WIND + '|', '바람', '', '3대4 012c'); note(f, '결제하지 못했어요'); });
  mk('보낼 수 없는 말이 있을 때', f => { write(f, '보낼 수 없는 말', '', '바람', '', '3대4 012c'); note(f, '보낼 수 없는 말이 있어요'); });
  mk('바람을 보낸 뒤', f => { other({ plane: '채움' })(f); bar(f, '닫기', '더 보기'); }, 1);

  mk('카메라', f => { sky(f); bar(f, '', '다음', '셔터'); }, 1);
  mk('찍은 직후', f => { sky(f); bar(f, '', '', '셔터', '판별 중'); }, 1);
  mk('하늘이 아니면', f => { sky(f, '3대4 커피'); msg(f, 572, '하늘이 보이지 않아요'); bar(f, '', '', '셔터', '다시 찍기'); }, 1);
  mk('위치를 끄고 카메라를 누르면', f => { sky(f, '3대4 042'); msg(f, 572, '위치를 허용하면 올릴 수 있어요'); bar(f, '', '다음', '글자 버튼', '설정 열기'); }, 1);
  mk('카메라를 껐을 때', f => { put(f, use('큰 하늘', v({ 상태: '카메라 꺼짐' })), { x: 0, y: 0 }); msg(f, 572, '카메라를 허용하면 찍을 수 있어요'); bar(f, '', '다음', '글자 버튼', '설정 열기'); });

  const KEEPS = '글은 지워지고 시만 남아요';
  mk('일기 쓰기', f => write(f, '빈', '', '다음', KEEPS));
  mk('쓰는 중', f => write(f, '쓰는 중', DIARY + '|', '다음', KEEPS));
  mk('1000자에 가까워지면', f => write(f, '길 때', LONG + '|', '다음', '962 / 1000'));
  mk('단어를 불러오지 못했을 때', f => write(f, '쓰는 중', DIARY, '다시', '인터넷이 끊겼어요'));
  mk('단어 고르기', f => words(f, '', '뒤로', '올리기 꺼짐'));
  mk('단어를 누르면', f => words(f, '서운하다', '뒤로', '올리기'));
  mk('비슷한 단어를 누르면', f => words(f, '야속하다', '뒤로', '올리기'));
  mk('올리는 중', f => words(f, '야속하다', '', '올리는 중'));
  mk('올리지 못했을 때', f => words(f, '야속하다', '뒤로', '다시', '안내', '인터넷이 끊겼어요'));

  const feed = dot => f => { grid(f, SQ, dot); put(f, use('아래 흐림', M), { x: 0, y: 0 }); bar(f, '뒤로', '설정'); };
  mk('내 하늘 모음', feed(1));
  mk('아직 올린 하늘이 없을 때', f => { put(f, use('격자 칸', v({ 상태: '빈 첫 칸' })), { x: 0, y: 64 }); bar(f, '뒤로', '설정'); });
  mk('내 하늘', f => { mine('안 읽음')(f); bar(f, '뒤로', '더 보기'); }, 1);
  mk('내 하늘 지우기', f => { mine('채움')(f); menu(f, ['지우기'], '별과 바람도 함께 지워져요'); bar(f, '', '닫기 오른쪽'); }, 1);
  mk('내 하늘이 내려갔을 때', f => { mine('채움')(f); menu(f, ['다시 확인 요청'], '신고로 지도에서 내려갔어요'); bar(f, '뒤로', '더 보기'); }, 1);

  const W1 = '저도 그날 이 하늘 보고 한참 서\n있었어요. 집에 가는 길이 조금 덜\n추웠어요.';
  const wind = (t, k) => f => { small(f); put(f, text(t, '제목 20', C(m, '글씨'), { w: 345, name: '바람' }), { x: 24, y: 232 }); put(f, use('바람 넘김 표시', v({ 지금: k })), { x: (W - 58) / 2, y: 767 }); };
  mk('바람 열기', f => { wind(W1, 1)(f); bar(f, '닫기', '더 보기'); });
  mk('옆으로 넘기면', f => { wind('달이 같이 찍혔네요!', 2)(f); bar(f, '닫기', '더 보기'); });
  mk('바람 메뉴', f => { wind(W1, 1)(f); menu(f, ['신고하기', '이 사람 바람 막기', '지우기']); bar(f, '', '닫기 오른쪽'); });
  mk('바람 신고', f => { put(f, text('어디 사는지 알 것 같은데 혹시 거기 맞나요', '본문 17', C(m, '글씨'), { w: 345, name: '바람' }), { x: 24, y: 96 }); ['괴롭히거나 위협해요', '성적인 말이에요', '개인정보를 물어요', '광고예요', '다른 이유예요'].forEach((t, i) => row(f, 232 + i * 48, '글자', t)); bar(f, '닫기'); });
  mk('알림', f => {
    put(f, rect(W, H, { fills: [image('잠금 화면 042')], name: '잠금 화면' }), { x: 0, y: 0 });
    put(f, sys('12월 28일 월요일', 19, solid('#FFFFFF'), { w: W, align: 'CENTER', lh: 28 }), { x: 0, y: 92 });
    put(f, sys('9:41', 88, solid('#FFFFFF'), { bold: 1, w: W, align: 'CENTER', lh: 104 }), { x: 0, y: 120 });
    put(f, use('시스템/알림', M), { x: 10, y: 656 });
  }, 1);

  const setting = (t, ko) => f => {
    const two = (y, a, l, r, first) => row(f, y, '둘 중 하나', a, i => {
      setProps(sub(i, '둘 중 하나'), { 고름: first ? '왼쪽' : '오른쪽' });
      setProps(sub(i, '왼쪽'), { 단어: l }); setProps(sub(i, '오른쪽'), { 단어: r });
    });
    two(96, t[0], t[1], t[2], d); two(144, t[3], '한국어', 'English', ko);
    row(f, 192, '스위치', t[4]); row(f, 240, '스위치', t[5]); row(f, 288, '글자', t[6]);
    [7, 8, 9, 10].forEach((k, i) => row(f, 384 + i * 48, '글자', t[k]));
    row(f, 624, '흐린 글자', t[11]); row(f, 672, '흐린 글자', t[12]);
    bar(f, '뒤로');
  };
  mk('설정', setting(['화면', '다크', '라이트', '언어', '알림', '불어오는 바람', '막은 바람', '공지사항', '문의하기', '이용약관', '개인정보 처리방침', '로그아웃', '계정 삭제'], 1));
  mk('English를 고르면', setting(['Appearance', 'Dark', 'Light', 'Language', 'Notifications', 'Incoming winds', 'Blocked winds', 'Announcements', 'Contact us', 'Terms of service', 'Privacy policy', 'Log out', 'Delete account'], 0));
  mk('막은 바람', f => { [['022', '12월 21일'], ['067', '12월 9일']].forEach(([n, t], i) => { const q = use('하늘이 있는 줄', M, { 날짜: t }); q.findOne(x => x.name === '하늘').fills = [image('정사각 ' + n)]; put(f, q, { x: 24, y: 96 + i * 80 }); }); bar(f, '뒤로'); });
  mk('공지사항', f => { [['1.1 업데이트', '1월 12일'], ['서버 점검 안내', '1월 5일'], ['이용약관 변경 안내', '12월 30일']].forEach(([a, b], i) => put(f, use('날짜가 있는 줄', M, { 제목: a, 날짜: b }), { x: 24, y: 96 + i * 78 })); bar(f, '뒤로'); });
  mk('이용약관', f => {
    const g = put(f, flow(fr(), 'V', { w: 345, gap: 24, name: '약관' }), { x: 24, y: 96 });
    put(g, text('이용약관', '제목 20', C(m, '글씨')));
    for (const [a, b] of TERMS) put(g, use('약관 조', M, { 제목: a, 본문: b }));
    put(f, use('아래 흐림', M), { x: 0, y: 0 }); bar(f, '뒤로');
  });
  mk('계정 삭제', f => { msg(f, 372, '계정을 삭제할까요', '사진과 받은 별, 바람이 모두 지워지고\n되돌릴 수 없어요'); bar(f, '닫기', '', '글자 버튼', '계정 삭제'); });
  return S;
}
const TERMS = [
  ['제1조 목적', '이 약관은 하늘과 바람과 별과 시(이하 ‘서비스’)를 이용하는 조건과 절차, 회원과 회사의 권리와 의무를 정합니다.'],
  ['제2조 용어', '‘회원’은 이 약관에 동의하고 서비스를 이용하는 사람을 말합니다.\n‘하늘’은 회원이 서비스에서 촬영해 올린 사진을 말합니다.\n‘바람’은 다른 회원의 하늘에 보내는 유료 메시지를 말합니다.\n‘별’은 다른 회원의 하늘에 누르는 좋아요를 말합니다.\n‘시’는 하늘과 함께 올리는 단어와 뜻을 말합니다.'],
  ['제3조 약관의 변경', '약관을 바꿀 때는 적용일과 이유를 적어 7일 전부터 공지사항으로 알립니다.'],
];
const GROUP = [['처음', 3], ['지도', 5], ['남의 하늘', 6], ['바람 보내기', 5], ['찍기', 5], ['쓰고 고르기', 9], ['내 하늘', 5], ['받은 바람', 5], ['설정', 6]];

async function layoutScreens() {
  const A = {}; for (const m of MODES) A[m] = screens(m);
  await flush();
  const names = Object.keys(A.다크);
  if (names.length !== GROUP.reduce((a, g) => a + g[1], 0)) throw new Error('화면 수가 맞지 않음 ' + names.length);
  let k = 0, y = 0;
  for (const [g, n] of GROUP) {
    label(g, '', 0, y);
    names.slice(k, k + n).forEach((s, i) => {
      put(figma.currentPage, text(s, '작은 글씨 15', C('라이트', '보조')), { x: i * 473, y: y + 56 });
      put(figma.currentPage, A.다크[s], { x: i * 473, y: y + 96 });
      put(figma.currentPage, A.라이트[s], { x: i * 473, y: y + 96 + H + 48 });
    });
    k += n; y += 96 + H * 2 + 48 + 160;
  }
  await flush();
}

async function fonts() {
  const all = (await figma.listAvailableFontsAsync()).map(f => f.fontName);
  const flat = s => s.replace(/[\s_-]/g, '').toLowerCase();
  const maru = all.filter(f => /^(maruburi|마루부리)/.test(flat(f.family)));
  const pick = re => maru.find(f => re.test(flat(f.family + f.style)));
  const r = maru.find(f => /^(regular|중간|보통)$/.test(flat(f.style)) && !/(light|bold|얇은|굵은)/.test(flat(f.family))), b = pick(/semibold|조금굵은/);
  const use = f => figma.loadFontAsync(f).then(() => f);
  FONT = r ? [await use(r), await use(b || r)] : [await use({ family: 'Noto Serif KR', style: 'Regular' }), await use({ family: 'Noto Serif KR', style: 'SemiBold' })];
  SYS = [await use({ family: 'Noto Sans KR', style: 'Regular' }), await use({ family: 'Noto Sans KR', style: 'Medium' })];
  return !!r;
}
async function page(name, first) {
  let p = figma.root.children.find(q => q.name === name);
  if (!p && first && figma.root.children[0].name === 'Page 1') { p = figma.root.children[0]; p.name = name; }
  if (!p) { p = figma.createPage(); p.name = name; }
  await figma.setCurrentPageAsync(p);
  return p;
}
async function run() {
  const old = figma.root.children.find(p => p.name === '컴포넌트');
  if (old) { await old.loadAsync(); if (old.children.length) return '이미 만들어져 있어요. 다시 만들려면 새 파일에서 실행해 주세요.'; }
  if (!(await fonts())) return '마루 부리 글꼴이 없어요. 글꼴을 설치하고 피그마를 껐다 켠 뒤 다시 실행해 주세요.';
  await foundation();
  const p1 = await page('기준과 에셋', true);
  for (const id of ['2:78', '2:220']) {
    const n = p1.children.find(c => c.id === id);
    if (n && (/^(atlas|imgs)/.test(n.name) || n.width === 1800 || n.width > 5000)) n.remove();
  }
  figma.root.setSharedPluginData('hawind', 't', '');
  await assets();
  await page('컴포넌트'); await components();
  await page('화면'); await layoutScreens();
  figma.viewport.scrollAndZoomIntoView(figma.currentPage.children.slice(0, 12));
  return '다 만들었어요.';
}
figma.notify('만드는 중이에요. 1분쯤 걸려요.', { timeout: 60000 });
setTimeout(() => run().then(m => figma.closePlugin(m), e => { console.error(e); figma.closePlugin('만들다 멈췄어요: ' + (e && e.message)); }), 100);

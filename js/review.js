// 12/2 서부 업무경감 연수 복기 — 단계·프롬프트는 content.js(연수 사이트에서 자동으로 옮김), 결과는 data.js(익명 합계)
import { STEPS, PROMPTS, PARTS, PART_COLOR, MOODS } from './content.js';
import { DATA } from './data.js';

const SITE = 'https://han.gl/261202';
const $ = (id) => document.getElementById(id);
const rel = (u) => (u && u.startsWith('/') ? u.slice(1) : u);
const emojiSrc = (c) => `emoji/${c}.svg`;
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(2)) if (c != null && c !== false) e.append(c);
  return e;
}
let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2200); }
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 아래로 */ }
  const ta = el('textarea', { readonly: true, style: 'position:fixed;top:-1000px;opacity:0' }); ta.value = text;
  document.body.append(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove(); return ok;
}

// ---------- 진행 예정(강사용 진행표에서) ----------
const PLAN = [
  ['15:30', 'mood', '접속 QR, 이름·학교 넣고 입장', ''],
  ['15:34', 'src', '받기 → HWPX → PDF → 한 파일로 합치기', 'zip 압축 풀기, 「PC 보호」 창, 106MB 설치 파일을 한꺼번에 받을 때 느림'],
  ['15:45', 'drive', '로그인, 「접수 공문」 폴더에 올리기', '크롬·Gemini·휴대폰이 같은 구글 계정인지'],
  ['15:50', 'doc', '일정 표 → 휴대폰 Live', 'Live는 휴대폰 Gemini 앱에서만'],
  ['15:59', 'letter', '양식 → MD → Gemini → JSON → hwpx', 'JSON 코드블록만 복사, MD가 첨부되지 않을 때'],
  ['16:13', 'cal', '사본 → 승인 → 공문 일정 넣기', '승인 창(고급 → 이동 → 허용), 메뉴가 안 보이면 F5'],
  ['16:26', 'train', '사본 → 비밀번호 → 웹 앱 배포 → 명단·엑셀', '배포 설정(실행: 나 · 액세스: 모든 사용자), 웹 앱이 안 열리면 시크릿 창'],
  ['16:38', null, '쉬는 시간 5분', ''],
  ['16:43', 'nb', '공유 노트북 복사 → 역할 → 질문 3개', '복사 단추 위치(⋮ → 노트북 복사)'],
  ['16:54', 'sgb', '가상 자료 → 취합 CSV → 노트북 점검', '같은 종류끼리 한 번에 넣기, 엑셀 말고 CSV'],
  ['17:10', null, '쉬는 시간 5분', ''],
  ['17:15', 'padlet', '마크다운으로 복사 → 노트북 → 표', '공유 창을 맨 아래까지 내리기'],
  ['17:30', 'eval', '시험지 나누기 → 노트북 채점 → 원본과 견주기', '1명당 2쪽, 빈 곳을 누르고 Ctrl+V'],
  ['18:00', 'wrap', '지킬 것, 소감, 만족도', ''],
];
const TROUBLE = [
  ['「확인되지 않은 앱」이 뜸', '내가 만든 사본이라 정상이에요. 고급 → 이동 → 허용'],
  ['앱스스크립트 「현재 파일을 열 수 없습니다」', '시크릿 창(Ctrl+Shift+N)에 웹 앱 주소를 붙여 열기'],
  ['사본 만들기·승인이 막힘(학교 계정 제한)', '개인 구글 계정으로. 안 되면 옆 선생님과 함께'],
  ['📅 일정 도우미 메뉴가 안 보임', '시트를 새로 고침(F5) 한 뒤 몇 초 기다리기'],
  ['사이드바가 「시트를 읽는 중…」', '2~3초 기다리고, 계속 그러면 사이드바를 닫고 다시 열기'],
  ['일정 도우미에 붙일 Gemini 답이 표·설명으로 옴', '그대로 붙여도 일정 줄만 읽어요'],
  ['AI소스변환기(hta)·PDF 도구가 막힘', '변환이 막히면 원래 PDF 17개로 이어 가기, 설치가 막히면 han.gl/PDF 「스마트 합치기」'],
  ['휴대폰 Live가 공문 내용을 모름', 'Live를 닫고 그 대화에서 마이크로 말해서 묻기. 그래도 안 되면 모음 PDF를 휴대폰 대화에 다시 붙이기'],
  ['실습 공문 zip을 못 받음', '1단계의 「가상 공문·업무분장 5건」으로 이어 가기'],
  ['변환기가 「문제 없음」이 아님', '빨간 글을 읽고 Gemini에게 「JSON 코드블록을 처음부터 끝까지 다시 써 줘」. 양식을 바꿔 올렸으면 그 양식의 MD로 다시'],
  ['노트북 복사 단추가 없음', '⋮ → 노트북 복사. 그래도 없으면 개인 구글 계정으로'],
  ['노트북에 엑셀이 안 올라감', 'CSV로 받아 올리거나 구글 시트로 열기'],
  ['패들렛에 「페이지를 마크다운으로 복사」가 없음', 'PC에서 공유 창을 맨 아래까지 내리기'],
  ['분할앱에 명렬표가 안 붙음', '화면 빈 곳을 한 번 누르고 Ctrl+V. 1명당 2쪽인지 확인'],
  ['Gemini 사용량 한도', '옆 선생님 계정과 함께'],
];

// ---------- 블록 ----------
const note = (html) => el('div', { class: 'note', html });
function promptBlock(b) {
  const text = PROMPTS[b.key] || '';
  const btn = el('button', { type: 'button', class: 'btn copy' }, '📋 복사');
  btn.onclick = async () => { const ok = await copyText(text); btn.textContent = ok ? '✓ 복사했어요' : '드래그해서 복사해 주세요'; setTimeout(() => { btn.textContent = '📋 복사'; }, 2200); };
  return el('div', { class: 'prompt small' }, el('div', { class: 'prompt-head' }, el('b', {}, b.title), btn), el('pre', { class: 'prompt-text', tabindex: '0' }, text));
}
function moreBlock(b) {
  return el('div', { class: 'more' }, el('div', { class: 'more-head' }, el('b', {}, b.title), el('span', { class: 'muted small' }, b.sub || '누르면 복사돼요')),
    el('div', { class: 'more-row' }, b.items.map((it) => {
      const c = el('button', { type: 'button', class: 'chip', title: it.text }, it.label);
      c.onclick = async () => toast((await copyText(it.text)) ? '복사했어요: ' + it.text.slice(0, 28) + '…' : '복사가 막혔어요');
      return c;
    })));
}
const tasksBlock = (b) => el('ol', { class: 'tasks' }, b.items.map((t) => el('li', { class: t.optional ? 'opt' : '' },
  el('div', { class: 't-text', html: t.text.replace(/^\(원하면\) /, '') }),
  t.hint ? el('div', { class: 't-hint', html: '💡 ' + t.hint }) : null)));
const linksBlock = (b) => el('div', { class: 'links' }, b.items.map((l) => {
  const hid = !l.url;   // 공개하지 않는 주소 → 연수 사이트로
  return el('a', { class: 'link-btn', href: hid ? SITE : rel(l.url), target: l.download ? null : '_blank', rel: 'noopener', download: l.download || null },
    el('img', { src: emojiSrc(l.emoji || '1f4bb'), alt: '' }),
    hid ? l.label.replace(/ 열기$/, '') + ' (연수 때 연수 사이트에서)' : l.label, l.download ? ' ⬇' : ' ↗');
}));
const fromSite = (label) => linksBlock({ items: [{ label, url: '', emoji: '1f4bb' }] });
function toolBlock(b) {
  const url = rel(b.url) + '.html';
  const d = el('details', { class: 'fold' }, el('summary', {}, b.title + ' (눌러서 펼치기)'), el('a', { class: 'small', href: url, target: '_blank', rel: 'noopener' }, '새 탭으로 크게 열기 ↗'));
  d.addEventListener('toggle', () => { if (d.open && !d.querySelector('iframe')) d.append(el('iframe', { class: 'tool-frame', src: url, style: `height:${b.height || 600}px`, title: b.title })); });
  return d;
}
const READY = !!DATA.ready;
function moodResult() {
  if (!READY || !DATA.mood) return note('📊 오늘 기분은 이름 없이 모은 결과만, 연수가 끝난 뒤 여기에 실려요.');
  const m = DATA.mood, max = Math.max(1, ...m.counts);
  return el('div', { class: 'result' }, el('div', { class: 'r-head' }, `오늘 기분 · ${m.n}명 응답`), el('div', { class: 'bars' }, MOODS.map((mo, i) => el('div', { class: 'bar-row' },
    el('img', { src: emojiSrc(mo.emoji), alt: '' }), el('span', {}, mo.label),
    el('span', { class: 'bar' }, el('i', { style: `width:${(m.counts[i] / max) * 100}%;background:${mo.color}` })), el('b', {}, m.counts[i] + '명')))));
}
function wall(b) {
  const list = READY ? (b.kind === 'idea' ? DATA.ideas : DATA.feels) || [] : [];
  if (!list.length) return note(READY ? `💬 「${b.title}」에는 이번 연수에서 올라온 글이 없어요.` : `💬 「${b.title}」 글은 연수가 끝난 뒤 이름 없이 여기에 실려요.`);
  return el('div', { class: 'result' }, el('div', { class: 'r-head' }, `${b.title} · ${list.length}개`), el('div', { class: 'wall' }, list.map((t) => el('div', { class: 'post' }, t))));
}
function blockNode(b) {
  switch (b.type) {
    case 'note': return note(b.html);
    case 'links': return linksBlock(b);
    case 'prompt': return promptBlock(b);
    case 'tasks': return tasksBlock(b);
    case 'more': return moreBlock(b);
    case 'tool': return toolBlock(b);
    case 'mood': return moodResult();
    case 'wall': return wall(b);
    case 'gongmun': return fromSite('소스 모음(실습공문.zip)');
    case 'exam': return fromSite('시험지 PDF (10명 · 20쪽)');
    default: return null;   // post·survey: 연수 시간에만
  }
}

// ---------- 그리기 ----------
const timeOf = (id) => (PLAN.find((p) => p[1] === id) || [])[0];
const isNum = (i) => i > 0 && i < STEPS.length - 1;
const noOf = (i) => (i === 0 ? '출석' : isNum(i) ? String(i) : '끝');
const count = (type, f) => STEPS.reduce((n, s) => n + s.blocks.filter((b) => b.type === type).reduce((k, b) => k + f(b), 0), 0);
const stats = [['🧭', '2부', '업무 경감 → 평가'], ['🧩', `${STEPS.length - 2}가지`, '실습'], ['✅', `${count('tasks', (b) => b.items.length)}개`, '따라 하는 할 일'], ['📋', `${count('prompt', () => 1)}개`, '복사해서 쓰는 글']];
$('stats').append(...stats.map(([e, n, l]) => el('div', { class: 'stat' }, el('span', { class: 'e' }, e), el('b', {}, n), el('span', {}, l))));
[1, 2].forEach((p) => $('toc').append(el('div', { class: 'toc-part', style: `--c:${PART_COLOR[p]}` }, el('b', {}, PARTS[p]),
  el('div', { class: 'toc-row' }, STEPS.map((s, i) => (s.part === p ? el('a', { href: '#s-' + s.id }, (isNum(i) ? i + '. ' : '') + s.short) : null))))));
$('toc').append(el('div', { class: 'toc-part', style: '--c:#00a363' }, el('b', {}, '도움'),
  el('div', { class: 'toc-row' }, el('a', { href: '#helper' }, '보조강사 선생님께'), el('a', { href: '#trouble' }, '막힐 때 이렇게'))));

const TRY = [
  '<b>1단계</b>: AI소스변환기로 hwp를 HWPX·PDF로 바꾸고 한 파일로 합치기(「가상 공문·업무분장 5건」으로)',
  '<b>5·6단계</b>: 시트 사본 만들기 → 승인, 웹 앱 배포까지 한 번',
  '<b>7단계</b>: 공유 노트북을 내 노트북으로 복사하기',
  '<b>10단계</b>: 분할앱(han.gl/PDF)의 「논서술형 분할」 화면과 명렬표 붙이는 곳 보기(시험지는 연수 때 열려요)',
  '휴대폰에 <b>Gemini 앱</b>을 깔고 PC와 같은 구글 계정으로 로그인',
];
$('helper-body').append(
  el('p', { style: 'margin:0' }, '연수 내용을 미리 보시라고 정리했어요. 아래 시간은 예정이라 현장에서 달라질 수 있어요.'),
  el('h3', {}, '미리 해 보시면 좋은 것'),
  el('ul', {}, TRY.map((h) => el('li', { html: h }))),
  el('h3', {}, '진행 예정과 자주 막히는 곳'),
  el('div', { class: 'tbl' }, el('table', {}, el('thead', {}, el('tr', {}, ['시각', '단계', '꼭 할 것', '자주 막히는 곳'].map((h) => el('th', {}, h)))),
    el('tbody', {}, PLAN.map(([t, id, what, help]) => {
      const i = STEPS.findIndex((s) => s.id === id);
      return el('tr', { class: id ? '' : 'rest' }, el('td', { class: 't' }, t), el('td', {}, id ? el('a', { href: '#s-' + id }, (isNum(i) ? i + ' ' : '') + STEPS[i].tab) : ''), el('td', {}, what), el('td', {}, help));
    })))),
  el('p', { class: 'muted', style: 'margin-bottom:0' }, '특히 여럿이 한꺼번에 받고 변환하는 1단계, 배포·승인이 있는 6단계, 파일을 여러 번 옮기는 8단계와 10단계에서 손이 많이 필요해요.'));

$('trouble-body').append(el('div', { class: 'tbl' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, '이럴 때'), el('th', {}, '이렇게'))),
  el('tbody', {}, TROUBLE.map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b)))))));

let last = 0;
STEPS.forEach((s, i) => {
  const c = `--c:${PART_COLOR[s.part]}`;
  if (s.part !== last) { last = s.part; $('steps').append(el('h2', { class: 'part-title', style: c }, PARTS[s.part])); }
  $('steps').append(el('section', { class: 'card step', id: 's-' + s.id, style: c },
    el('div', { class: 'step-head' }, el('span', { class: 'no', style: isNum(i) ? null : 'font-size:12px' }, noOf(i)),
      el('div', {}, el('div', { class: 'part' }, PARTS[s.part]), el('h2', {}, s.title)),
      el('span', { class: 'time', title: '시작 예정 시각' }, timeOf(s.id))),
    el('p', { class: 'goal' }, s.goal), s.blocks.map(blockNode)));
});
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

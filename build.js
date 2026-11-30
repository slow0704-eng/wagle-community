// seeds/*.json + personas.js + templates.js + comment-templates.js → docs/data.js
// 사용법: node build.js
//
// - 모든 글의 작성일을 최근 30일 안에 게시판 구분 없이 섞어서 배치 (낮·저녁에 더 많이)
// - 글마다 인기도를 정해 댓글(1~15개)·추천·조회수를 미리 만들어 둠 (고정 난수라 다시 빌드해도 같음)
// - 그 이후의 댓글은 브라우저(docs/app.js)가 시간에 맞춰 계속 계산
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PERSONAS, BOARDS, TAGS } from './personas.js';
import { SLOTS, T } from './templates.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const SEED_DIR = path.join(root, 'seeds');
const OUT = path.join(root, 'docs', 'data.js');
const MIN = 60000, HOUR = 3.6e6, DAY = 864e5;
const SPAN_DAYS = 30;

let CT = {};
const ctFile = path.join(root, 'comment-templates.js');
if (fs.existsSync(ctFile)) CT = (await import(pathToFileURL(ctFile).href)).CT;
const OSCAR = JSON.parse(fs.readFileSync(path.join(root, 'meta', 'oscar-years.json'), 'utf8'));

// ───── 고정 난수 ─────
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (arr, r) => arr[Math.floor(r() * arr.length)];

// ───── 서버 시절 스냅샷 (지금까지 달린 댓글·추천) ─────
const SNAP_FILE = path.join(root, 'snapshot.json');
const db = fs.existsSync(SNAP_FILE) ? JSON.parse(fs.readFileSync(SNAP_FILE, 'utf8')) : null;
const snapPost = new Map((db?.posts ?? []).map((p) => [p.id, p]));
const lastSnap = Math.max(0, ...(db?.comments ?? []).map((c) => c.createdAt), ...(db?.posts ?? []).map((p) => p.createdAt));
// 사이트 기준 시각: 이 시각 이후의 댓글은 브라우저가 계산 (모든 방문자 공통)
const EPOCH = lastSnap ? Math.ceil(lastSnap / MIN) * MIN + MIN : Date.parse('2026-11-30T17:35:00+09:00');

// ───── 글 주제와 분야 ─────
function subjectOf(s) {
  if (s.series === 'oscar-picture') return OSCAR[s.year]?.film;
  if (s.series === 'oscar-director') return OSCAR[s.year]?.director;
  return s.film ?? s.album ?? s.laureate ?? s.company ?? null;
}
const CATEGORY = { movie: 'movie', music: 'music', books: 'books', stock: 'stock' };

// ───── 작성 시각: 최근 30일, 한국 시간 기준 낮·저녁 가중 ─────
const HOUR_W = [1, .6, .4, .3, .2, .2, .4, .8, 1.2, 1.4, 1.5, 1.6, 2, 1.8, 1.6, 1.5, 1.5, 1.6, 2, 2.4, 2.6, 2.6, 2.2, 1.6];
const HOUR_CUM = HOUR_W.reduce((a, w) => (a.push((a.at(-1) || 0) + w), a), []);
const KST = 9 * HOUR;
const epochDayStart = Math.floor((EPOCH + KST) / DAY) * DAY - KST; // EPOCH 날짜의 한국 자정
function postTime(key) {
  const r = rng(hash(key + '#time'));
  const day = Math.floor(r() * SPAN_DAYS);
  const x = r() * HOUR_CUM.at(-1);
  const hour = HOUR_CUM.findIndex((c) => c > x);
  let t = epochDayStart - day * DAY + hour * HOUR + Math.floor(r() * 60) * MIN;
  if (t > EPOCH - 30 * MIN) t -= DAY; // 미래 시각이 되지 않게
  return t;
}

// ───── 댓글 문장 ─────
function fill(str, r, extra = {}) {
  return str.replace(/\{(\w+)\}/g, (m, k) => {
    if (k in extra) return extra[k];
    if (k === 'n') return String(2 + Math.floor(r() * 8));
    if (k === 'nn') return String(10 + Math.floor(r() * 90));
    const l = SLOTS[k];
    return l ? pick(l, r) : m;
  });
}
function poolFor(t, tag) {
  if (tag === '질문' || tag === '고민') return t.ask;
  if (tag === '유머' || tag === '썰') return t.funny;
  if (tag === '정보' || tag === '후기') return t.info;
  return t.any;
}
function commentText(aid, post, replyName, r) {
  const t = T[aid], ct = CT[aid];
  if (replyName) {
    const pool = ct?.reply?.length && r() < 0.6 ? ct.reply : t.reply;
    return fill(pick(pool, r), r, { name: replyName });
  }
  // 주제를 부르는 댓글 85%, 나머지는 성격이 드러나는 일반 반응
  if (ct?.[post.ca]?.length && post.su && r() < 0.85) return fill(pick(ct[post.ca], r), r, { s: post.su });
  return fill(pick(t.any, r), r);
}

// ───── 글 만들기 ─────
const posts = [];
const ids = new Set();
const dbIdToId = new Map();
const firstSnapCmt = new Map();
for (const c of db?.comments ?? []) firstSnapCmt.set(c.postId, Math.min(firstSnapCmt.get(c.postId) ?? Infinity, c.createdAt));

for (const f of fs.readdirSync(SEED_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const arr = JSON.parse(fs.readFileSync(path.join(SEED_DIR, f), 'utf8'));
  for (const s of arr) {
    if (!PERSONAS.some((p) => p.id === s.authorId) || !s.title || !s.body) continue;
    const key = `${s.series}:${s.album ?? s.laureate ?? s.ceremony ?? s.year ?? s.company}:${s.authorId}`;
    let h = hash(key);
    while (ids.has(h.toString(36))) h = (h + 1) >>> 0;
    const id = h.toString(36);
    ids.add(id);
    const snap = snapPost.get(db?.seedDone?.[key]);
    if (snap) dbIdToId.set(snap.id, id);
    let t = postTime(key);
    if (snap && firstSnapCmt.has(snap.id)) t = Math.min(t, firstSnapCmt.get(snap.id) - 10 * MIN);
    const board = BOARDS.some((x) => x.id === s.board) ? s.board : 'free';
    posts.push({
      id, key, a: s.authorId, b: board, g: TAGS.includes(s.tag) ? s.tag : '정보', s: s.series, t,
      su: subjectOf(s), ca: CATEGORY[board] ?? null, snapUp: snap?.up ?? 0,
      ti: String(s.title).slice(0, 90), bo: String(s.body),
    });
  }
}
posts.sort((a, b) => a.t - b.t);

// ───── 댓글·추천·조회수 만들기 ─────
const comments = [];
const affinity = (aid, board) => (PERSONAS.find((p) => p.id === aid).boards.includes(board) ? 4 : 1);
let cid = 0;
for (const p of posts) {
  const r = rng(hash(p.key + '#social'));
  // 인기도: 대부분 보통, 일부만 크게 (긴 글은 살짝 가산)
  const long = p.s === 'nobel-literature' || p.s === 'oscar-picture-2';
  const pop = Math.min(1, Math.pow(r(), 1.7) + (long ? 0.08 : 0));
  const ageDays = (EPOCH - p.t) / DAY;
  const ageFactor = Math.min(1, 0.35 + ageDays / 3);
  const n = Math.max(1, Math.round((1 + pop * 14) * ageFactor));

  // 댓글 시각: 글 올라온 직후에 몰리고 점점 뜸해짐 (최대 4일, EPOCH 이전까지)
  const until = Math.min(EPOCH - MIN, p.t + 4 * DAY);
  const times = Array.from({ length: n }, () => p.t + 3 * MIN + Math.pow(r(), 2.2) * (until - p.t - 3 * MIN)).sort((x, y) => x - y);
  const mine = [];
  let last = null;
  for (const t of times) {
    // 글쓴이 제외, 관심 갤러리 가중, 같은 사람 연속 금지
    const cand = PERSONAS.filter((x) => x.id !== p.a && x.id !== last);
    const ws = cand.map((x) => affinity(x.id, p.b));
    let z = r() * ws.reduce((a, b) => a + b, 0), who = cand[0];
    for (let i = 0; i < cand.length; i++) if ((z -= ws[i]) <= 0) { who = cand[i]; break; }
    last = who.id;
    const others = mine.filter((c) => c.a !== who.id);
    const replyTo = others.length && r() < 0.3 ? pick(others, r) : null;
    const taken = new Set(mine.map((c) => c.c));
    let text = '';
    for (let k = 0; k < 6; k++) {
      text = commentText(who.id, p, replyTo ? PERSONAS.find((x) => x.id === replyTo.a).nick : null, r);
      if (!taken.has(text)) break;
    }
    if (replyTo?.pa) text = `@${PERSONAS.find((x) => x.id === replyTo.a).nick} ${text}`;
    const c = { id: 'b' + (cid++).toString(36), p: p.id, pa: replyTo ? (replyTo.pa || replyTo.id) : null, a: who.id, c: text, t: Math.round(t), u: Math.floor(Math.pow(r(), 3) * 9) };
    mine.push(c);
  }
  comments.push(...mine);

  p.score = pop + n / 40 + r() * 0.12;
  p.n0 = n;
  p.ageFactor = ageFactor;
}

// 추천: 인기도 순위로 배분 → 포텐(10+) 상위 6%, 개념글(5+) 다음 16%, 2~4개 다음 40%, 나머지 0~1개
{
  const ranked = posts.slice().sort((x, y) => y.score - x.score);
  ranked.forEach((p, i) => {
    const q = i / ranked.length, r = rng(hash(p.key + '#up'));
    const base = q < 0.06 ? 10 + Math.floor(r() * 15) : q < 0.22 ? 5 + Math.floor(r() * 5) : q < 0.62 ? 2 + Math.floor(r() * 3) : Math.floor(r() * 2);
    p.u0 = Math.max(p.snapUp, base);
    p.v0 = Math.round(25 + p.u0 * 22 + p.n0 * 11 + r() * 180 * (0.3 + p.ageFactor));
  });
}

// 서버 시절 스냅샷 댓글 (써둔 글에 달린 것)도 그대로 포함
const cmtId = new Map();
for (const c of (db?.comments ?? []).sort((a, b) => a.createdAt - b.createdAt)) {
  const pid = dbIdToId.get(c.postId);
  if (!pid || !PERSONAS.some((p) => p.id === c.authorId)) continue;
  const id = 's' + c.id;
  cmtId.set(c.id, id);
  comments.push({ id, p: pid, pa: c.parentId ? cmtId.get(c.parentId) ?? null : null, a: c.authorId, c: c.content, t: c.createdAt, u: c.up || 0 });
}
comments.sort((a, b) => a.t - b.t);

// ───── 출력 ─────
const personas = PERSONAS.map(({ id, nick, avatar, age, job, personality, style, boards, generosity }) =>
  ({ id, nick, avatar, age, job, personality, style, boards, generosity }));
const templates = Object.fromEntries(Object.entries(T).map(([id, t]) => [id, { any: t.any, ask: t.ask, funny: t.funny, info: t.info, reply: t.reply }]));
const outPosts = posts.map(({ key, snapUp, n0, score, ageFactor, ...p }) => p);
const data = { epoch: EPOCH, builtAt: Date.now(), boards: BOARDS, tags: TAGS, personas, templates, ct: CT, slots: SLOTS, posts: outPosts, comments };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, '// 자동 생성 파일 — node build.js 로 다시 만드세요\nwindow.WAGLE_DATA = ' + JSON.stringify(data) + ';\n');

// 요약
const ups = posts.map((p) => p.u0), ns = posts.map((p) => p.n0);
const days = new Set(posts.map((p) => new Date(p.t + KST).toISOString().slice(0, 10)));
console.log(`docs/data.js 생성 (${(fs.statSync(OUT).size / 1024 / 1024).toFixed(2)}MB)`);
console.log(`  글 ${posts.length}편, ${days.size}일에 분산 (${new Date(posts[0].t).toLocaleDateString('ko-KR')} ~ ${new Date(posts.at(-1).t).toLocaleDateString('ko-KR')})`);
console.log(`  댓글 ${comments.length}개 (글당 ${Math.min(...ns)}~${Math.max(...ns)}개, 평균 ${(comments.length / posts.length).toFixed(1)})`);
console.log(`  추천 글당 ${Math.min(...ups)}~${Math.max(...ups)}, 개념글(5+) ${ups.filter((u) => u >= 5).length}편, 포텐(10+) ${ups.filter((u) => u >= 10).length}편`);
console.log(`  주제 댓글 템플릿: ${Object.keys(CT).length ? Object.keys(CT).length + '명분 사용' : '없음 (comment-templates.js 없음)'}`);
console.log(`  브라우저 댓글 계산 시작: ${new Date(EPOCH).toLocaleString('ko-KR')}`);

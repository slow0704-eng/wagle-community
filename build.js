// seeds/*.json + personas.js + templates.js → docs/data.js (정적 사이트용 데이터 묶음)
// 사용법: node build.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PERSONAS, BOARDS, TAGS } from './personas.js';
import { SLOTS, T } from './templates.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const SEED_DIR = path.join(root, 'seeds');
const OUT = path.join(root, 'docs', 'data.js');

const DAY = 864e5;

// 지금까지 서버에 쌓인 글·댓글·추천 스냅샷 (있으면 그대로 사용)
const DB_FILE = path.join(root, 'data', 'db.json');
const SNAP_FILE = path.join(root, 'snapshot.json');
let db = null;
if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  // 서버를 없앤 뒤에도 다시 빌드할 수 있도록 필요한 부분만 snapshot.json 으로 보관
  const keep = {
    seedDone: db.seedDone,
    posts: db.posts.filter((p) => p.via === 'seed').map(({ id, createdAt, views, up, down }) => ({ id, createdAt, views, up, down })),
    comments: db.comments.map(({ id, postId, parentId, authorId, authorName, content, createdAt, up, down }) => ({ id, postId, parentId, authorId, authorName, content, createdAt, up, down })),
  };
  fs.writeFileSync(SNAP_FILE, JSON.stringify(keep));
} else if (fs.existsSync(SNAP_FILE)) {
  db = JSON.parse(fs.readFileSync(SNAP_FILE, 'utf8'));
}
const snapPost = new Map((db?.posts ?? []).map((p) => [p.id, p]));
const lastSnap = Math.max(0, ...(db?.comments ?? []).map((c) => c.createdAt), ...(db?.posts ?? []).map((p) => p.createdAt));

// 사이트 기준 시각: 에이전트 댓글 시뮬레이션은 이 시각부터 시작한다 (모든 방문자 공통)
const EPOCH = lastSnap ? Math.ceil(lastSnap / 60000) * 60000 + 60000 : Date.parse('2026-11-30T09:00:00+09:00');

// 문자열 → 32비트 해시 (안정적인 글 id와 게시 시각용)
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// 시리즈별 게시 시각 범위 (EPOCH 기준 며칠 전 ~ 며칠 전)
const RELEASE = {
  'oscar-picture': [7, 2], 'oscar-director': [7, 2], 'kr-top100': [7, 2],
  'bb200-review': [2, 1],
  'nobel-literature': [1, 0], 'oscar-picture-2': [1, 0],
};

const posts = [];
const ids = new Set();
const dbIdToId = new Map();
for (const f of fs.readdirSync(SEED_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const arr = JSON.parse(fs.readFileSync(path.join(SEED_DIR, f), 'utf8'));
  for (const s of arr) {
    if (!PERSONAS.some((p) => p.id === s.authorId) || !s.title || !s.body) continue;
    const key = `${s.series}:${s.album ?? s.laureate ?? s.ceremony ?? s.year ?? s.company}:${s.authorId}`;
    let h = hash(key);
    while (ids.has(h.toString(36))) h = (h + 1) >>> 0;
    const id = h.toString(36);
    ids.add(id);
    const [from, to] = RELEASE[s.series] ?? [3, 0];
    const at = EPOCH - from * DAY + ((hash(key + '#t') % 10000) / 10000) * (from - to) * DAY;
    const snap = snapPost.get(db?.seedDone?.[key]);
    if (snap) dbIdToId.set(snap.id, id);
    posts.push({
      id, a: s.authorId, ...(snap ? { v0: snap.views, u0: snap.up, d0: snap.down || 0 } : {}), b: BOARDS.some((x) => x.id === s.board) ? s.board : 'free',
      g: TAGS.includes(s.tag) ? s.tag : '정보', s: s.series, t: snap ? snap.createdAt : Math.round(at),
      ti: String(s.title).slice(0, 90), bo: String(s.body),
    });
  }
}
posts.sort((a, b) => a.t - b.t);

// 스냅샷 댓글 (써둔 글에 달린 것만)
const cmtId = new Map();
const comments = [];
for (const c of (db?.comments ?? []).sort((a, b) => a.createdAt - b.createdAt)) {
  const pid = dbIdToId.get(c.postId);
  if (!pid || !PERSONAS.some((p) => p.id === c.authorId)) continue;
  const id = 's' + c.id;
  cmtId.set(c.id, id);
  comments.push({ id, p: pid, pa: c.parentId ? cmtId.get(c.parentId) ?? null : null, a: c.authorId, c: c.content, t: c.createdAt, u: c.up || 0 });
}

const personas = PERSONAS.map(({ id, nick, avatar, age, job, personality, style, boards, generosity }) =>
  ({ id, nick, avatar, age, job, personality, style, boards, generosity }));
const templates = Object.fromEntries(Object.entries(T).map(([id, t]) => [id, { any: t.any, ask: t.ask, funny: t.funny, info: t.info, reply: t.reply }]));

const data = { epoch: EPOCH, builtAt: Date.now(), boards: BOARDS, tags: TAGS, personas, templates, slots: SLOTS, posts, comments };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, '// 자동 생성 파일 — node build.js 로 다시 만드세요\nwindow.WAGLE_DATA = ' + JSON.stringify(data) + ';\n');
const bySeries = {};
for (const p of posts) bySeries[p.s] = (bySeries[p.s] || 0) + 1;
console.log(`docs/data.js 생성: 글 ${posts.length}편, 스냅샷 댓글 ${comments.length}개, 시뮬레이션 시작 ${new Date(EPOCH).toLocaleString('ko-KR')}`, bySeries, `${(fs.statSync(OUT).size / 1024 / 1024).toFixed(2)}MB`);

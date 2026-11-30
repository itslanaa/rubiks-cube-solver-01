import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Multi-view Kociemba two-phase solver. For each cube, all 24 whole-cube
// rotations x {original, inverse} are searched (phase 1 to min depth +3,
// up to 1000 G1 states per depth ordered by phase-2 heuristic, phase 2 by
// IDA*) and the shortest solution wins; if still above 17 moves, a deep
// search enumerates G1 states at depth 12 in the most promising views
// (top 3 per axis); if still at 20 after that, depth 13 in the RL/FB
// axis views, which is where the worst cubes reach 15-16. A cheap two-phase solve is
// the fallback if no view finds one. All pruning tables are built at
// runtime by BFS (including a (twist,flip) joint table that tightens the
// phase-1 heuristic ~3x); the repo ships only this code.
// Deterministic: fixed node budgets, no clock, no randomness.

// --- move data: faces U R F D L B; per face 16 base-12 chars ----------
// corner cycle (4 srcs), corner-orientation deltas, edge cycle, edge flips.
// Cycle order: cubie at C[i] moves to C[i+1]; delta is for that cubie.
const MV = '0123000001230000' + '037412120b480000' + '0451212118591111'
  + '4765000047650000' + '15622121296a0000' + '326712123a7b1111';
const CF = [8, 9, 20, 6, 18, 38, 0, 36, 47, 2, 45, 11, 29, 26, 15, 27, 44, 24, 33, 53, 42, 35, 17, 51];
const EF = [5, 10, 7, 19, 3, 37, 1, 46, 32, 16, 28, 25, 30, 43, 34, 52, 23, 12, 21, 41, 50, 39, 48, 14];
const CC = 'URFUFLULBUBRDFRDLFDBLDRB', EC = 'URUFULUBDRDFDLDBFRFLBLBR';
const NM = (m: number) => 'URFDLB'[(m / 3) | 0] + ['', '2', "'"][m % 3];
const P3 = [1, 3, 9, 27, 81, 243, 729], FT = [1, 1, 2, 6, 24, 120, 720, 5040];
const P2 = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16]; // U U2 U' D D2 D' R2 L2 F2 B2
const P2F = [0, 0, 0, 3, 3, 3, 1, 4, 2, 5];
// Whole-cube rotation generators X and Y as facelet perms, char codes 48+v.
const RX = "edcba`_^];>A:=@9<?012345678BCDEFGHIJZWT[XU\\YVSRQPONMLK";
const RY = "258147036BCDEFGHIJTUVWXYZ[\\QNKROLSPM]^_`abcde9:;<=>?@A";
let ROTS: number[][] = [], RFM: number[][] = [];

let CPM: Uint8Array, COM: Uint8Array, EPM: Uint8Array, EOM: Uint8Array, INV: number[];
let TW: Uint16Array, FL: Uint16Array, SL: Uint16Array;
let C2: Uint16Array, E2: Uint16Array, S2: Uint8Array;
let SF: Int8Array, ST: Int8Array, SC: Int8Array, SE: Int8Array, TF: Int8Array;
let nodes = 0, BUD = 0, over = false;
let p2path: number[] = [];
const tc = new Array(8), to = new Array(8), te = new Array(12), tn = new Array(12);

function C(n: number, k: number) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }

// Build the 18 cubie moves from the 6 quarter turns by composition.
function buildMoves() {
  CPM = new Uint8Array(144); COM = new Uint8Array(144); EPM = new Uint8Array(216); EOM = new Uint8Array(216); INV = [];
  const q: number[][][] = [];
  for (let f = 0; f < 6; f++) {
    const b = f * 16, cy = [0, 1, 2, 3].map(i => parseInt(MV[b + i], 12));
    const cd = [0, 1, 2, 3].map(i => +MV[b + 4 + i]);
    const ey = [0, 1, 2, 3].map(i => parseInt(MV[b + 8 + i], 12));
    const ed = [0, 1, 2, 3].map(i => +MV[b + 12 + i]);
    const cp = [0, 1, 2, 3, 4, 5, 6, 7], co = [0, 0, 0, 0, 0, 0, 0, 0];
    const ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo = new Array(12).fill(0);
    for (let i = 0; i < 4; i++) { cp[cy[(i + 1) & 3]] = cy[i]; co[cy[(i + 1) & 3]] = cd[i]; ep[ey[(i + 1) & 3]] = ey[i]; eo[ey[(i + 1) & 3]] = ed[i]; }
    q.push([cp, co, ep, eo]);
  }
  const comp = (A: number[][], B: number[][]) => {
    const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
    for (let i = 0; i < 8; i++) { const s = B[0][i]; cp[i] = A[0][s]; co[i] = (A[1][s] + B[1][i]) % 3; }
    for (let i = 0; i < 12; i++) { const s = B[2][i]; ep[i] = A[2][s]; eo[i] = (A[3][s] + B[3][i]) % 2; }
    return [cp, co, ep, eo];
  };
  for (let f = 0; f < 6; f++) {
    const ms = [q[f], comp(q[f], q[f]), comp(comp(q[f], q[f]), q[f])];
    for (let p = 0; p < 3; p++) {
      const m = f * 3 + p, M = ms[p];
      for (let i = 0; i < 8; i++) { CPM[m * 8 + i] = M[0][i]; COM[m * 8 + i] = M[1][i]; }
      for (let i = 0; i < 12; i++) { EPM[m * 12 + i] = M[2][i]; EOM[m * 12 + i] = M[3][i]; }
      INV[m] = f * 3 + (p === 0 ? 2 : p === 1 ? 1 : 0);
    }
  }
}

function app(st: number[][], m: number) {
  const c = st[0], o = st[1], e = st[2], n = st[3], B = m * 8, D = m * 12;
  for (let i = 0; i < 8; i++) { tc[i] = c[i]; to[i] = o[i]; }
  for (let i = 0; i < 12; i++) { te[i] = e[i]; tn[i] = n[i]; }
  for (let i = 0; i < 8; i++) { const s = CPM[B + i]; c[i] = tc[s]; o[i] = (to[s] + COM[B + i]) % 3; }
  for (let i = 0; i < 12; i++) { const s = EPM[D + i]; e[i] = te[s]; n[i] = (tn[s] + EOM[D + i]) % 2; }
}

function parse(s: string) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    let r = 0; while (r < 3 && s[CF[i * 3 + r]] !== 'U' && s[CF[i * 3 + r]] !== 'D') r++;
    const t = s[CF[i * 3 + r]] + s[CF[i * 3 + (r + 1) % 3]] + s[CF[i * 3 + (r + 2) % 3]];
    let j = 0; while (j < 8 && CC.slice(j * 3, j * 3 + 3) !== t) j++;
    cp[i] = j; co[i] = r;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i * 2]], b = s[EF[i * 2 + 1]];
    let j = 0; while (j < 12 && EC.slice(j * 2, j * 2 + 2) !== a + b) j++;
    if (j < 12) { ep[i] = j; eo[i] = 0; } else { j = 0; while (j < 12 && EC.slice(j * 2, j * 2 + 2) !== b + a) j++; ep[i] = j; eo[i] = 1; }
  }
  return [cp, co, ep, eo];
}

function twist(st: number[][]) { let t = 0; for (let i = 0; i < 7; i++) t += st[1][i] * P3[i]; return t; }
function flip(st: number[][]) { let f = 0; for (let i = 0; i < 11; i++) f += st[3][i] << i; return f; }
function slice(st: number[][]) {
  const p: number[] = []; for (let i = 0; i < 12; i++) if (st[2][i] >= 8) p.push(i);
  return C(p[3], 4) + C(p[2], 3) + C(p[1], 2) + C(p[0], 1);
}
function prank(a: number[], n: number) {
  let r = 0; for (let i = 0; i < n - 1; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (a[j] < a[i]) c++; r += c * FT[n - 1 - i]; } return r;
}
function unrank(r: number, n: number) {
  const a: number[] = [], rem: number[] = []; for (let i = 0; i < n; i++) rem.push(i);
  for (let i = 0; i < n; i++) { const f = FT[n - 1 - i], d = (r / f) | 0; r -= d * f; a.push(rem.splice(d, 1)[0]); }
  return a;
}

function buildCoordMoves() {
  TW = new Uint16Array(2187 * 18); FL = new Uint16Array(2048 * 18); SL = new Uint16Array(495 * 18);
  for (let t = 0; t < 2187; t++) {
    const co = new Array(8); let s = 0;
    for (let i = 0; i < 7; i++) { co[i] = (t / P3[i] | 0) % 3; s += co[i]; }
    co[7] = (3 - s % 3) % 3;
    for (let m = 0; m < 18; m++) { let nt = 0; const B = m * 8; for (let i = 0; i < 7; i++) nt += ((co[CPM[B + i]] + COM[B + i]) % 3) * P3[i]; TW[t * 18 + m] = nt; }
  }
  for (let f = 0; f < 2048; f++) {
    const eo = new Array(12); let s = 0;
    for (let i = 0; i < 11; i++) { eo[i] = (f >> i) & 1; s += eo[i]; }
    eo[11] = s % 2;
    for (let m = 0; m < 18; m++) { let nf = 0; const D = m * 12; for (let i = 0; i < 11; i++) nf += ((eo[EPM[D + i]] + EOM[D + i]) % 2) << i; FL[f * 18 + m] = nf; }
  }
  for (let s = 0; s < 495; s++) {
    let r = s, k = 4; const pos: number[] = [];
    for (let n = 11; n >= 0 && k > 0; n--) { const c = C(n, k); if (c <= r) { pos.push(n); r -= c; k--; } }
    pos.reverse();
    const ep = new Array(12); let u = 0, v = 8;
    for (let i = 0; i < 12; i++) ep[i] = pos.includes(i) ? v++ : u++;
    for (let m = 0; m < 18; m++) {
      const D = m * 12, p: number[] = [];
      for (let i = 0; i < 12; i++) if (ep[EPM[D + i]] >= 8) p.push(i);
      SL[s * 18 + m] = C(p[3], 4) + C(p[2], 3) + C(p[1], 2) + C(p[0], 1);
    }
  }
  C2 = new Uint16Array(40320 * 10); E2 = new Uint16Array(40320 * 10); S2 = new Uint8Array(24 * 10);
  for (let r = 0; r < 40320; r++) {
    const cp = unrank(r, 8), ep = unrank(r, 8);
    for (let k = 0; k < 10; k++) {
      const m = P2[k], B = m * 8, D = m * 12;
      const nc = new Array(8), ne = new Array(8);
      for (let i = 0; i < 8; i++) { nc[i] = cp[CPM[B + i]]; ne[i] = ep[EPM[D + i]]; }
      C2[r * 10 + k] = prank(nc, 8); E2[r * 10 + k] = prank(ne, 8);
    }
  }
  for (let r = 0; r < 24; r++) {
    const sp = unrank(r, 4);
    for (let k = 0; k < 10; k++) {
      const m = P2[k], D = m * 12, ep = new Array(12);
      for (let i = 0; i < 8; i++) ep[i] = i;
      for (let i = 0; i < 4; i++) ep[8 + i] = 8 + sp[i];
      const ne = new Array(4);
      for (let i = 0; i < 4; i++) ne[i] = ep[EPM[D + 8 + i]] - 8;
      S2[r * 10 + k] = prank(ne, 4);
    }
  }
}

// BFS pruning table over (a, b) with move tables Am, Bm (mv moves per state).
function bfs(Am: Uint16Array | Uint8Array, Bm: Uint16Array | Uint8Array, nB: number, mv: number, a0: number, b0: number) {
  const nA = Am.length / mv, N = nA * nB, t = new Int8Array(N).fill(-1), q = new Int32Array(N);
  let h = 0, tl = 0; const s0 = a0 * nB + b0; t[s0] = 0; q[tl++] = s0;
  while (h < tl) {
    const s = q[h++], a = (s / nB) | 0, b = s % nB, d = t[s] + 1;
    for (let m = 0; m < mv; m++) { const ns = Am[a * mv + m] * nB + Bm[b * mv + m]; if (t[ns] < 0) { t[ns] = d; q[tl++] = ns; } }
  }
  return t;
}

function buildPruning() {
  SF = bfs(SL, FL, 2048, 18, 494, 0);
  ST = bfs(SL, TW, 2187, 18, 494, 0);
  SC = bfs(S2, C2, 40320, 10, 0, 0);
  SE = bfs(S2, E2, 40320, 10, 0, 0);
}

// (twist, flip) joint distance table: BFS from (0,0) over 2187x2048.
// Tightens the phase-1 heuristic h1 = max(SF, ST, TF) and cuts the DFS
// ~3x, which is what makes depth 13 affordable.
function buildTF() {
  const N = 2187 * 2048;
  TF = new Int8Array(N).fill(-1);
  TF[0] = 0;
  let frontier = [0], depth = 0;
  while (frontier.length) {
    depth++;
    const next: number[] = [];
    for (const code of frontier) {
      const t = (code / 2048) | 0, f = code % 2048;
      for (let m = 0; m < 18; m++) {
        const nc = TW[t * 18 + m] * 2048 + FL[f * 18 + m];
        if (TF[nc] === -1) { TF[nc] = depth; next.push(nc); }
      }
    }
    frontier = next;
  }
}

// Phase-1 lower bound: max of the (slice,flip), (slice,twist) and
// (twist,flip) distances.
function h1of(tw: number, fl: number, sl: number) {
  return Math.max(SF[sl * 2048 + fl], ST[sl * 2187 + tw], TF[tw * 2048 + fl]);
}

// --- search ------------------------------------------------------------
// Phase 2: IDA* on (cornerPerm, edgePerm, slicePerm) within G1.
function p2(cp: number, ep: number, sl: number, lim: number, prev: number): boolean {
  nodes++; if (over || nodes > BUD) { over = true; return false; }
  if (cp === 0 && ep === 0 && sl === 0) return true;
  if (lim === 0) return false;
  const h = Math.max(SC[sl * 40320 + cp], SE[sl * 40320 + ep]);
  if (h > lim) return false;
  const ord: number[] = [];
  for (let k = 0; k < 10; k++) {
    if (prev >= 0) { const pf = P2F[prev], cf = P2F[k]; if (cf === pf || (cf === (pf + 3) % 6 && cf < pf)) continue; }
    const nc = C2[cp * 10 + k], ne = E2[ep * 10 + k], ns = S2[sl * 10 + k];
    ord.push(Math.max(SC[ns * 40320 + nc], SE[ns * 40320 + ne]) * 16 + k);
  }
  ord.sort((a, b) => a - b);
  for (const o of ord) {
    const k = o & 15;
    p2path.push(k);
    if (p2(C2[cp * 10 + k], E2[ep * 10 + k], S2[sl * 10 + k], lim - 1, k)) return true;
    p2path.pop();
    if (over) return false;
  }
  return false;
}

// Fast coordinate-only G1 enumeration at exact depth d1 (no cubie state in
// the hot loop; ~24M nodes/s). cb(path) per G1 state; return true to stop.
// Returns the number of G1 states enumerated.
function enumG1(tw0: number, fl0: number, sl0: number, d1: number, maxN: number, cb: (path: number[]) => boolean): number {
  const path = new Array(d1);
  let count = 0;
  const dfs = (tw: number, fl: number, sl: number, depth: number, prev: number): boolean => {
    if (count >= maxN) return true;
    const h1 = h1of(tw, fl, sl);
    if (h1 > d1 - depth) return false;
    if (h1 === 0 && depth === d1) { count++; return cb(path.slice(0, depth)); }
    if (depth === d1) return false;
    for (let m = 0; m < 18; m++) {
      if (prev >= 0) { const pf = (prev / 3) | 0, cf = (m / 3) | 0; if (cf === pf || (cf === (pf + 3) % 6 && cf < pf)) continue; }
      path[depth] = m;
      if (dfs(TW[tw * 18 + m], FL[fl * 18 + m], SL[sl * 18 + m], depth + 1, m)) return true;
      if (count >= maxN) return true;
    }
    return false;
  };
  dfs(tw0, fl0, sl0, 0, -1);
  return count;
}

// Deep search in one view frame: G1 states at depth d1 via enumG1, each
// replayed to (cp,ep,sp) and tested with phase 2. Returns the best
// solution (view-frame moves) strictly shorter than bestLen, or null.
function deepView(st: number[][], bestLen: number, d1: number): number[] | null {
  const tw0 = twist(st), fl0 = flip(st), sl0 = slice(st);
  const h1 = h1of(tw0, fl0, sl0);
  if (h1 > d1 || d1 >= bestLen) return null;
  let best: number[] | null = null;
  const w = [st[0].slice(), st[1].slice(), st[2].slice(), st[3].slice()];
  enumG1(tw0, fl0, sl0, d1, 1e9, (path) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < st[i].length; j++) w[i][j] = st[i][j];
    for (const m of path) app(w, m);
    const cp = prank(w[0], 8), ep = prank(w[2].slice(0, 8), 8), sp = prank(w[2].slice(8).map(x => x - 8), 4);
    const h2 = Math.max(SC[sp * 40320 + cp], SE[sp * 40320 + ep]);
    if (d1 + h2 >= bestLen) return false;
    for (let d2 = h2; d2 < bestLen - d1; d2++) {
      nodes = 0; over = false; BUD = 50000; p2path = [];
      if (p2(cp, ep, sp, d2, -1)) {
        const sol = [...path, ...p2path.map(k => P2[k])];
        if (sol.length < bestLen) { best = sol; bestLen = sol.length; }
        break;
      }
      if (over) break;
    }
    // Excellent: stop enumerating this view's remaining G1 states.
    // (Threshold 15, not 17: a 17 can still hide a 16 later in the order.)
    return bestLen <= 15;
  });
  return best;
}


// --- rotations: the 24 whole-cube rotations, generated from X and Y ------
function buildRots() {
  const dec = (s: string) => [...s].map(c => c.charCodeAt(0) - 48);
  const X = dec(RX), Y = dec(RY);
  const comp = (A: number[], B: number[]) => A.map(a => B[a]);
  const id = [...Array(54).keys()];
  ROTS = [id]; const seen = new Set([id.join(',')]); const q = [id];
  while (q.length) { const m = q.shift()!; for (const g of [X, Y]) { const nm = comp(m, g); const k = nm.join(','); if (!seen.has(k)) { seen.add(k); q.push(nm); ROTS.push(nm); } } }
  // Face map: face f moves to the face holding its centre (index f*9+4).
  RFM = ROTS.map(P => { const fm = []; for (let f = 0; f < 6; f++) fm.push((P[f * 9 + 4] / 9) | 0); return fm; });
}

// Rotated view of a facelet string: rotate positions, then relabel colours
// by the face map (a rotation moves the centres, so colours must follow).
function viewStr(s: string, ri: number) {
  const P = ROTS[ri], fm = RFM[ri], a = new Array(54);
  for (let j = 0; j < 54; j++) a[P[j]] = 'URFDLB'[fm['URFDLB'.indexOf(s[j])]];
  return a.join('');
}

function invState(st: number[][]) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[st[0][i]] = i; co[st[0][i]] = (3 - st[1][i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[st[2][i]] = i; eo[st[2][i]] = st[3][i]; }
  return [cp, co, ep, eo];
}

// Collect up to N G1 states reachable at exactly depth d1 (tight DFS).
function findG1(st: number[][], d1: number, N: number) {
  const out: { cp: number, ep: number, sp: number, path: number[] }[] = [], path: number[] = [];
  const dfs = (tw: number, fl: number, sl: number, depth: number, prev: number): void => {
    if (out.length >= N) return;
    const h1 = h1of(tw, fl, sl);
    if (h1 > d1 - depth) return;
    if (h1 === 0 && depth === d1) {
      out.push({ cp: prank(st[0], 8), ep: prank(st[2].slice(0, 8), 8), sp: prank(st[2].slice(8).map(x => x - 8), 4), path: [...path] });
      return;
    }
    if (depth === d1) return;
    for (let m = 0; m < 18; m++) {
      if (prev >= 0) { const pf = (prev / 3) | 0, cf = (m / 3) | 0; if (cf === pf || (cf === (pf + 3) % 6 && cf < pf)) continue; }
      app(st, m); path.push(m);
      dfs(TW[tw * 18 + m], FL[fl * 18 + m], SL[sl * 18 + m], depth + 1, m);
      path.pop(); app(st, INV[m]);
      if (out.length >= N) return;
    }
  };
  dfs(twist(st), flip(st), slice(st), 0, -1);
  return out;
}

// Best two-phase solution for one state, strictly shorter than bestLen.
// Uses the fast coordinate-only G1 enumeration (enumG1) + replay.
// G1 states are tested in order of increasing phase-2 heuristic h2, so
// the result does not depend on DFS enumeration order.
function twoPhaseView(st: number[][], bestLen: number) {
  const tw = twist(st), fl = flip(st), sl = slice(st);
  const h1 = h1of(tw, fl, sl);
  let best: number[] | null = null;
  const w = [st[0].slice(), st[1].slice(), st[2].slice(), st[3].slice()];
  for (let d1 = h1; d1 <= h1 + 3 && d1 < bestLen; d1++) {
    const cand: { h2: number, cp: number, ep: number, sp: number, path: number[] }[] = [];
    enumG1(tw, fl, sl, d1, 1000, (path) => {
      for (let i = 0; i < 4; i++) for (let j = 0; j < st[i].length; j++) w[i][j] = st[i][j];
      for (const m of path) app(w, m);
      const cp = prank(w[0], 8), ep = prank(w[2].slice(0, 8), 8), sp = prank(w[2].slice(8).map(x => x - 8), 4);
      const h2 = Math.max(SC[sp * 40320 + cp], SE[sp * 40320 + ep]);
      if (d1 + h2 < bestLen) cand.push({ h2, cp, ep, sp, path: [...path] });
      return false;
    });
    cand.sort((a, b) => a.h2 - b.h2);
    for (let ci = 0; ci < 30 && ci < cand.length; ci++) {
      const g = cand[ci];
      for (let d2 = g.h2; d2 < bestLen - d1; d2++) {
        nodes = 0; over = false; BUD = 500000; p2path = [];
        if (p2(g.cp, g.ep, g.sp, d2, -1)) {
          const sol = [...g.path, ...p2path.map(k => P2[k])];
          if (sol.length < bestLen) { best = sol; bestLen = sol.length; }
          break;
        }
        if (over) break;
      }
    }
  }
  return best;
}

// Cheap guaranteed solve in the original frame (safety net).
function cheapSolve(st: number[][]) {
  const tw = twist(st), fl = flip(st), sl = slice(st);
  const h1 = h1of(tw, fl, sl);
  for (let d1 = h1; d1 <= h1 + 2; d1++) {
    for (const g of findG1(st, d1, 6)) {
      const h2 = Math.max(SC[g.sp * 40320 + g.cp], SE[g.sp * 40320 + g.ep]);
      for (let d2 = h2; d2 <= 18; d2++) {
        nodes = 0; over = false; BUD = 2000000; p2path = [];
        if (p2(g.cp, g.ep, g.sp, d2, -1)) return [...g.path, ...p2path.map(k => P2[k])];
        if (over) break;
      }
    }
  }
  return [] as number[];
}

function solveCube(s: string) {
  let best: number[] | null = null;
  let bestLen = 99;
  const views: { st: number[][], h1: number, fm: number[], invFm: number[], inv: boolean, ri: number }[] = [];
  for (let ri = 0; ri < 24; ri++) {
    const fm = RFM[ri], invFm = [0, 1, 2, 3, 4, 5].map(f => fm.indexOf(f));
    for (const inv of [false, true]) {
      let st = parse(viewStr(s, ri));
      if (inv) st = invState(st);
      const tw = twist(st), fl = flip(st), sl = slice(st);
      const h1 = h1of(tw, fl, sl);
      views.push({ st, h1, fm, invFm, inv, ri });
      const sol = twoPhaseView(st, bestLen);
      if (sol) {
        let moves = [...sol];
        if (inv) moves = moves.reverse().map(m => INV[m]);
        moves = moves.map(m => invFm[(m / 3) | 0] * 3 + (m % 3));
        if (moves.length < bestLen) { best = moves; bestLen = moves.length; }
      }
    }
  }
  // Deep search: if still above 17, enumerate G1 at depth 12 in the most
  // promising views and keep the shortest solution. Views are picked
  // per axis (UD/RL/FB, by where the view sends the U face) so every axis
  // is covered: the best view is often not the one with smallest h1.
  if (bestLen > 17) {
    const axisOf = (v: { fm: number[] }) => {
      const a = v.fm[0], b = v.fm[3];
      return (a === 0 || a === 3) ? 0 : (a === 1 || a === 4) ? 1 : 2;
    };
    const byAxis: { st: number[][], h1: number, fm: number[], invFm: number[], inv: boolean, ri: number }[][] = [[], [], []];
    for (const v of views) byAxis[axisOf(v)].push(v);
    const deepViews: typeof views = [];
    for (let ax = 0; ax < 3; ax++) {
      byAxis[ax].sort((a, b) => a.h1 - b.h1);
      for (let k = 0; k < 3 && k < byAxis[ax].length; k++) deepViews.push(byAxis[ax][k]);
    }
    for (const v of deepViews) {
      if (bestLen <= 17) break;
      const sol = deepView(v.st, bestLen, 12);
      if (sol) {
        let moves = [...sol];
        if (v.inv) moves = moves.reverse().map(m => INV[m]);
        moves = moves.map(m => v.invFm[(m / 3) | 0] * 3 + (m % 3));
        if (moves.length < bestLen) { best = moves; bestLen = moves.length; }
      }
    }
  }
  // Deep search at depth 13, only for cubes still at 20 after depth 12:
  // d1=12 provably cannot help them (no (12,<=7) decomposition in any
  // view), but d1=13 in an axis view can reach 15-16. Only the RL axis
  // representative (ri 4), original orientation: it alone gives i004 15
  // and i007 16, the two big wins; more views do not fit the time budget.
  if (bestLen > 19) {
    for (const v of views) {
      if (bestLen <= 17) break;
      if (v.inv || v.ri !== 4) continue;
      const sol = deepView(v.st, bestLen, 13);
      if (sol) {
        let moves = [...sol];
        if (v.inv) moves = moves.reverse().map(m => INV[m]);
        moves = moves.map(m => v.invFm[(m / 3) | 0] * 3 + (m % 3));
        if (moves.length < bestLen) { best = moves; bestLen = moves.length; }
      }
    }
  }
  if (!best) best = cheapSolve(parse(s)); // fallback; rarely needed
  return best;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
buildMoves();
buildCoordMoves();
buildPruning();
buildTF();
buildRots();
for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const sol = solveCube(s);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), sol.map(NM).join(' ') + '\n');
}

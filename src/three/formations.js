import * as THREE from 'three';
import land from '../data/land.json';
import { R as EARTH, facing, sunVec, toVec } from './globe.js';
import { CITIES } from './world.js';

// One set of 420 tiles, many shapes. Every formation gives each tile a position, facing, size and colour.
export const N = 420;
const COLS = 28;
const C = { dark: '#2b3235', mid: '#59646a', white: '#eef1f1', lime: '#c8f31d', slab: '#181d1f' };
const rgb = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new THREE.Color(v)]));
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Z = new THREE.Vector3(0, 0, 1);

// ZYNORA: 7x9 letter, block colour, side colour, tilt in degrees (same as components/Logo.jsx)
const BLOCKS = [
  ['1111111 1111111 0000110 0001100 0011000 0110000 1100000 1111111 1111111', '#1668e3', '#0b429c', -6],
  ['1100011 1100011 1110111 0111110 0011100 0011100 0011100 0011100 0011100', '#dd2a20', '#98140d', 5],
  ['1100011 1110011 1110011 1111011 1101111 1100111 1100111 1100011 1100011', '#f39200', '#b05f00', -4],
  ['0111110 1111111 1100011 1100011 1100011 1100011 1100011 1111111 0111110', '#12993f', '#08662a', 5],
  ['1111110 1111111 1100011 1100011 1111111 1111110 1101100 1100110 1100011', '#6540d6', '#40239a', -5],
  ['0011100 0111110 1110111 1100011 1100011 1111111 1111111 1100011 1100011', '#0e9fbd', '#07687d', 6],
];
const SMALL = { A: '111 101 111 101 101', P: '111 101 111 100 100', O: '111 101 101 101 111', I: '1 1 1 1 1', N: '1001 1101 1011 1001 1001', T: '111 010 010 010 010', M: '10001 11011 10101 10001 10001', E: '111 100 110 100 111' };

function pack(points, view) {
  const f = { pos: new Float32Array(N * 3), quat: new Float32Array(N * 4), scale: new Float32Array(N * 3), col: new Float32Array(N * 3), part: new Int8Array(N).fill(-1), wave: 0, hover: 0, turn: 0, roll: 0, ...view };
  points.forEach((p, i) => {
    if (p.part !== undefined) f.part[i] = p.part;
    f.pos.set([p.x, p.y, p.z || 0], i * 3);
    const q = p.q || (p.n ? new THREE.Quaternion().setFromUnitVectors(Z, p.n) : new THREE.Quaternion().setFromAxisAngle(Z, p.a || 0));
    f.quat.set(q.toArray(), i * 4);
    f.scale.set([p.sx || p.s, p.sy || p.s, p.sz || p.s], i * 3);
    f.col.set((p.color || rgb[p.c]).toArray(), i * 3);
  });
  return f;
}
// fill up to N with drifting dust, then hand each point to the tile at a similar angle so shapes flow into each other
function pair(points, ref, dustZ = 0) {
  const pts = points.slice(0, N);
  for (let i = pts.length; i < N; i++) { const a = rand(i) * 6.28, r = 2.7 + rand(i + 9) * 1.6; pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: rand(i + 5) * 2 - 1 + dustZ, s: 0.08, a, c: 'mid' }); }
  const by = (p) => Math.atan2(p.y, p.x) + Math.hypot(p.x, p.y) * 0.02;
  const order = ref.map((p, i) => [by(p), i]).sort((a, b) => a[0] - b[0]);
  const out = [];
  pts.sort((a, b) => by(a) - by(b)).forEach((p, k) => { out[order[k][1]] = p; });
  return out;
}

export function buildFormations(now = new Date()) {
  const grid = (fn) => Array.from({ length: N }, (_, i) => fn(i % COLS, Math.floor(i / COLS), i));

  const wave = grid((c, r, i) => ({ x: (c - 13.5) * 0.66, y: (7 - r) * 0.66, s: 0.56, c: rand(i) > 0.94 ? 'lime' : rand(i + 3) > 0.8 ? 'mid' : 'dark' }));

  // calendar: a solid slab, two binder rings and one big key per day of next month
  const month = new Date(now.getFullYear(), now.getMonth() + 1, 1), first = month.getDay();
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), rows = Math.ceil((first + count) / 7);
  const cw = 0.645, ch = 2.95 / rows, slab = [], days = [];
  for (let r = 0; r < 15; r++) for (let c = 0; c < 23; c++) slab.push({ x: (c - 11) * 0.213, y: (7 - r) * 0.3, z: -0.22, sx: 0.27, sy: 0.38, sz: 0.3, c: 'slab' });
  for (const x of [-1.35, 1.35]) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; slab.push({ x, y: 2.2 + Math.sin(a) * 0.3, z: -0.2 + Math.cos(a) * 0.3, s: 0.125, c: 'lime' }); }
  for (let n = 1; n <= count; n++) {
    const cell = first + n - 1, col = cell % 7, row = Math.floor(cell / 7), open = col > 0 && col < 6 && rand(n + 40) > 0.16;
    const d = { num: n, col, row, open, x: (col - 3) * cw, y: 0.98 - ch * (row + 0.5), z: open ? 0.06 : -0.06, sx: cw - 0.07, sy: ch - 0.07, sz: 0.3, c: open ? 'white' : 'dark' };
    days.push(d); slab.push(d);
  }
  const calendar = pair(slab, wave, -0.4);

  const clock = [];
  [2.42, 2.24].forEach((R) => { for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; clock.push({ x: Math.cos(a) * R, y: Math.sin(a) * R, z: R > 2.3 ? 0 : 0.12, a, s: 0.175, c: 'white' }); } });
  for (let h = 0; h < 12; h++) for (let k = 0; k < 3; k++) { const a = (h / 12) * Math.PI * 2, R = 1.95 - k * 0.15; clock.push({ x: Math.cos(a) * R, y: Math.sin(a) * R, z: 0.05, a, s: h % 3 ? 0.09 : 0.14, c: 'white' }); }
  const hand = (turn, len, z) => {
    const a = Math.PI / 2 - turn * Math.PI * 2;
    for (let k = 0; k < len; k++) for (const w of [-0.5, 0.5]) { const d = k * 0.125; clock.push({ x: Math.cos(a) * d - Math.sin(a) * w * 0.13, y: Math.sin(a) * d + Math.cos(a) * w * 0.13, z, a, s: 0.128, c: 'lime' }); }
  };
  const mins = now.getMinutes() / 60; // the hands show the visitor's real time
  hand(mins, 14, 0.42); hand(((now.getHours() % 12) + mins) / 12, 9, 0.26);
  for (let i = 0, left = N - clock.length; i < left; i++) { const R = Math.sqrt((i + 0.5) / left) * 2.05, a = i * 2.39996; clock.push({ x: Math.cos(a) * R, y: Math.sin(a) * R, z: -0.3, a, s: 0.19, c: 'dark' }); }

  // globe: real coastlines (Natural Earth, public domain), bright where it is daytime right now
  const sun = sunVec(now), night = new THREE.Color('#46535a');
  const globe = land.map(([lat, lon]) => {
    const n = toVec(lat, lon), p = n.clone().multiplyScalar(EARTH + 0.045), day = THREE.MathUtils.smoothstep(n.dot(sun), -0.12, 0.2);
    return { x: p.x, y: p.y, z: p.z, q: facing(n), sx: 0.178, sy: 0.178, sz: 0.13, color: night.clone().lerp(rgb.white, day) };
  });
  CITIES.forEach((c) => { const n = toVec(c.lat, c.lon), p = n.clone().multiplyScalar(EARTH + 0.24); globe.push({ x: p.x, y: p.y, z: p.z, q: facing(n), sx: 0.1, sy: 0.1, sz: 0.66, c: 'lime' }); });

  const check = [];
  const line = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.round(len / 0.19);
    for (let k = 0; k <= n; k++) for (let w = -1.5; w <= 1.5; w++) for (const z of [0.3, 0.12]) check.push({ x: x0 + ((x1 - x0) * k) / n - Math.sin(a) * w * 0.19, y: y0 + ((y1 - y0) * k) / n + Math.cos(a) * w * 0.19, z, a, s: 0.185, c: 'lime' });
  };
  line(-1.05, 0.02, -0.38, -0.65); line(-0.24, -0.5, 1.05, 0.82);
  [2.36, 2.18, 2.0].forEach((R, k) => { const n = 76 - k * 6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = R + 0.09 * Math.sin(a * 12); check.push({ x: Math.cos(a) * q, y: Math.sin(a) * q, z: k * 0.1 - 0.1, a, s: 0.18, c: 'white' }); } });

  // the full logo: six coloured blocks with raised white letters, APPOINTMENT below. `part` = which letter a tile belongs to
  const logo = [], wine = new THREE.Color('#3d0a22');
  BLOCKS.forEach(([rowsOf, main, side, tilt], k) => {
    const cx = (k - 2.5) * 0.93, cy = 0.42 + (k % 2 ? -0.05 : 0.05), a = -tilt * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const put = (x, y, o) => logo.push({ x: cx + x * cos - y * sin, y: cy + x * sin + y * cos, a, part: k, ...o });
    put(0, -0.07, { z: -0.16, sx: 0.94, sy: 0.98, sz: 0.5, color: new THREE.Color(side) });
    put(0, 0, { z: 0, sx: 0.94, sy: 0.98, sz: 0.5, color: new THREE.Color(main) });
    rowsOf.split(' ').forEach((bits, r) => [...bits].forEach((bit, c) => { if (bit === '1') put((c - 3) * 0.084, (4 - r) * 0.084, { z: 0.2, sx: 0.09, sy: 0.09, sz: 0.2, c: 'white' }); }));
  });
  const wide = 'APPOINTMENT'.split('').map((l) => SMALL[l].split(' ')), cols = wide.reduce((n, l) => n + l[0].length + 1.6, -1.6), step = 5.5 / cols;
  let at = 0;
  for (const l of wide) {
    l.forEach((bits, r) => [...bits].forEach((bit, c) => { if (bit === '1') logo.push({ x: (at + c - (cols - 1) / 2) * step, y: -0.62 - r * step, z: 0, s: step * 1.03, color: wine, part: 6 }); }));
    at += l[0].length + 1.6;
  }

  const tunnel = grid((c, r, i) => {
    const a = (c / COLS) * Math.PI * 2 + r * 0.09, R = 6.5 + rand(i) * 1.8, n = new THREE.Vector3(-Math.cos(a), -Math.sin(a), 0);
    return { x: Math.cos(a) * R, y: Math.sin(a) * R, z: 2.5 - r * 1.4, n, s: 0.34 + rand(i + 2) * 0.22, c: rand(i + 7) > 0.93 ? 'lime' : rand(i + 3) > 0.75 ? 'mid' : 'dark' };
  });

  // d = desktop placement, m = phone placement: [x, y, z, rotX, rotY, rotZ, scale]
  const right = { d: [2.75, -0.1, 0, -0.08, -0.42, 0.03, 0.98], m: [0, 1.45, 0, -0.08, -0.32, 0.03, 0.53] };
  if (logo.length > N) console.warn('logo needs more tiles than there are', logo.length);
  return {
    wave: pack(wave, { d: [0, -2.75, -1, -1.16, 0, 0, 1], m: [0, -2.3, -2, -1.08, 0, 0, 0.8], wave: 1, hover: 1 }),
    calendar: pack(calendar, {
      d: [2.85, -0.15, 0, -0.1, -0.44, 0.03, 1.02], m: [0, 1.4, 0, -0.08, -0.3, 0.02, 0.6], cw, ch,
      title: month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      days: days.map((d) => ({ ...d, i: calendar.indexOf(d) })),
    }),
    clock: pack(pair(clock, calendar), { ...right, hover: 0.4 }),
    globe: pack(pair(globe, clock), { d: [2.8, -0.2, 0, 0.42, 0, 0, 1.02], m: [0, 1.4, 0, 0.42, 0, 0, 0.5], turn: 1 }),
    check: pack(pair(check, calendar), { ...right, hover: 0.4 }),
    booked: pack(pair(check, calendar), { d: [0, 0.75, 0, -0.05, -0.25, 0, 0.82], m: [0, 0.75, 0, -0.05, -0.25, 0, 0.6], hover: 0.4 }),
    tunnel: pack(tunnel, { d: [0, 0, 0, 0, 0, 0, 1], m: [0, 0, 0, 0, 0, 0, 0.72], roll: 0.05 }),
    logo: pack(pair(logo, calendar), { d: [2.8, 0.1, 0, -0.1, -0.3, 0.03, 0.9], m: [0, 1.4, 0, -0.08, -0.2, 0.02, 0.53] }),
  };
}

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildFormations, N } from './formations.js';
import { buildCalendarFace } from './calendarFace.js';
import { buildGlobe } from './globe.js';
import { CITIES, showCity, world } from './world.js';

const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Fixed WebGL backdrop. On the home page it follows the scroll through every `[data-form]` section;
 * pass `form` to hold a single shape (auth and content pages).
 */
export default function TileWorld({ form }) {
  const holder = useRef(null);

  useEffect(() => {
    const el = holder.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl;
    try { gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return; } // no WebGL: plain pink page
    gl.setClearColor('#ffbdd5');
    gl.toneMapping = THREE.NeutralToneMapping;
    el.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#ffbdd5', 12, 25);
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.z = 12;
    const pmrem = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture; scene.environmentIntensity = 0.38;
    const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(-5, 7, 5);
    const rim = new THREE.PointLight('#c8f31d', 26, 30); rim.position.set(6, 3, 3);
    scene.add(key, rim);

    const geo = new RoundedBoxGeometry(1, 1, 0.7, 3, 0.14);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.12 });
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const group = new THREE.Group(); group.add(mesh); scene.add(group);

    const forms = buildFormations();
    const start = forms[form || 'wave'];
    const pos = new Float32Array(start.pos), quat = new Float32Array(start.quat), size = new Float32Array(N * 3), col = new Float32Array(start.col);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(col, 3);
    // calendar: which tile is which day, how far each day is lifted, and the day being picked
    const cal = forms.calendar, face = form ? null : buildCalendarFace(cal);
    if (face) group.add(face.group);
    const earth = form ? null : buildGlobe();
    if (earth) group.add(earth.group);
    let yaw = -CITIES[0].lon * Math.PI / 180, stay = 0;
    const dayOf = new Int16Array(N).fill(-1); cal.days.forEach((d, n) => { dayOf[d.i] = n; });
    const lift = new Float32Array(cal.days.length), speed = new Float32Array(cal.days.length);
    const tour = cal.days.map((d, n) => (d.open ? n : -1)).filter((n) => n >= 0).sort((a, b) => ((a * 7) % 11) - ((b * 7) % 11) || a - b);
    let shown = 0, arrived = 0, picked = tour[0], turn = 0, wait = 0;
    const delay = Float32Array.from({ length: N }, (_, i) => (Math.sin(i * 78.233) * 43758.5453 % 1 + 1) % 1);

    let small = false, track = [], foot = 0, nav = 0, maxY = 0, raf = 0, last = performance.now(), time = 0, spin = 0, formed = 0, pulse = world.pulse, ring = 99, first = true;
    const mouse = { x: 0, y: 0, on: false }, look = { x: 0, y: 0 };

    const measure = () => {
      if (form) return;
      const vh = window.innerHeight;
      foot = (document.querySelector('footer')?.getBoundingClientRect().top ?? 1e6) + window.scrollY;
      nav = document.querySelector('header')?.offsetHeight || 0; maxY = document.documentElement.scrollHeight - vh;
      track = [...document.querySelectorAll('[data-form]')].map((s) => {
        const top = s.getBoundingClientRect().top + window.scrollY;
        return { f: forms[s.dataset.form], top, end: Math.max(top, top + s.offsetHeight - vh) };
      });
    };
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      small = w / h < 0.95;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
      gl.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      measure();
    };
    // which two shapes are we between, and how far? shapes hold while their section fills the screen
    const where = () => {
      if (form || !track.length) return [start, start, 0];
      const y = window.scrollY;
      let i = track.findLastIndex((s) => y >= s.top - 1); if (i < 0) i = 0;
      const a = track[i], b = track[i + 1];
      if (world.booked && y < window.innerHeight * 0.2) return [forms.booked, forms.booked, 0];
      if (!b || y <= a.end) return [a.f, a.f, 0];
      const t = (y - a.end) / Math.max(1, b.top - a.end);
      return [a.f, b.f, reduced ? Math.round(t) : t];
    };

    const ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), nrm = new THREE.Vector3();
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qg = new THREE.Quaternion(), eu = new THREE.Euler();
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), sc = new THREE.Vector3(), lime = new THREE.Color('#c8f31d');

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduced) time += dt;
      const [A, B, t] = where(), T = smooth(t);
      const k = first || reduced ? 1 : 1 - Math.exp(-dt * 7);
      const pa = small ? A.m : A.d, pb = small ? B.m : B.d;
      const waveAmt = lerp(A.wave, B.wave, T), hover = reduced ? 0 : lerp(A.hover, B.hover, T);

      // whole object: placement, slow spin, gentle lean toward the pointer
      look.x += (mouse.x - look.x) * Math.min(1, dt * 4); look.y += (mouse.y - look.y) * Math.min(1, dt * 4);
      if (!reduced) spin += dt;
      // globe: turn the current city to the front, move on every few seconds unless the visitor chose one
      const earthAmt = form ? 0 : A === forms.globe ? 1 - T : B === forms.globe ? T : 0;
      if (earthAmt > 0.9 && !reduced) { stay = world.cityHeld ? 0 : stay + dt; if (stay > 4.2) { stay = 0; showCity((world.city + 1) % CITIES.length); } }
      const want = -(CITIES[world.city].lon + 9) * Math.PI / 180, gap = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      yaw += gap * (reduced ? 1 : 1 - Math.exp(-dt * 2.4));
      eu.set(pa[3], pa[4] + yaw * A.turn, pa[5] + spin * A.roll); qa.setFromEuler(eu);
      eu.set(pb[3], pb[4] + yaw * B.turn, pb[5] + spin * B.roll); qb.setFromEuler(eu);
      qa.slerp(qb, T);
      const lean = reduced ? 0 : 1 - waveAmt * 0.75;
      qg.setFromEuler(eu.set(-look.y * 0.16 * lean + Math.sin(time * 0.7) * 0.03 * lean, look.x * 0.28 * lean + Math.sin(time * 0.5) * 0.06 * lean, 0));
      group.quaternion.copy(qg.multiply(qa));
      v.set(lerp(pa[0], pb[0], T), lerp(pa[1], pb[1], T), lerp(pa[2], pb[2], T));
      let zoom = lerp(pa[6], pb[6], T);
      // page end: the footer must not cover the logo. Wide screens: it stays on the right, rises and fits the space left above the footer.
      // Phones: the footer needs the whole screen, so the logo simply scrolls away with the page.
      const past = !form && A === forms.logo ? Math.max(0, window.scrollY - track[track.length - 1].end) : 0;
      const unit = (2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360)) / window.innerHeight; // world size of one pixel
      camera.position.y = small ? -past * unit : 0;
      if (past && !small) {
        const p = smooth(past / Math.max(1, maxY - track[track.length - 1].end)), low = foot - window.scrollY, e = Math.min(1, p * 3);
        zoom = lerp(zoom, Math.min(zoom, ((low - nav) * unit) / 2.7), e);
        v.y = lerp(v.y, (window.innerHeight / 2 - (nav + low) / 2) * unit + 0.02 * zoom, e);
      }
      group.position.lerp(v, k);
      group.scale.setScalar(lerp(group.scale.x, zoom, k));
      group.updateMatrixWorld();

      // pointer on the object's own plane
      let hx = 99, hy = 99;
      const calAmt = form ? 0 : A === cal ? 1 - T : B === cal ? T : 0;
      if ((hover || calAmt > 0.6) && mouse.on) {
        ray.setFromCamera(mouse, camera);
        plane.setFromNormalAndCoplanarPoint(nrm.set(0, 0, 1).applyQuaternion(group.quaternion), group.position);
        if (ray.ray.intersectPlane(plane, hit)) { group.worldToLocal(hit); hx = hit.x; hy = hit.y; }
      }
      if (pulse !== world.pulse) { pulse = world.pulse; ring = 0; }
      ring += dt * 7;

      // calendar: days ripple in on arrival, then a pick hops from day to day (or follows the pointer)
      if (face) {
        arrived = calAmt > 0.9 ? arrived + dt : 0;
        const ready = calAmt > 0.93 && (reduced || arrived > 0.45); // print the numbers once the tiles have landed
        shown += ((ready ? 1 : 0) - shown) * (reduced ? 1 : Math.min(1, dt * (ready ? 5 : 12)));
        const over = calAmt > 0.6 ? cal.days.findIndex((d) => d.open && Math.abs(hx - d.x) < cal.cw / 2 && Math.abs(hy - d.y) < cal.ch / 2) : -1;
        wait += dt;
        if (over >= 0) { picked = over; wait = -0.6; } else if (!reduced && wait > 1.5) { wait = 0; turn = (turn + 1) % tour.length; picked = tour[turn]; }
        const step = Math.min(dt, 0.033);
        for (let n = 0; n < lift.length; n++) { const to = n === picked && calAmt > 0.6 ? 1 : 0; if (reduced) lift[n] = to; else { speed[n] += ((to - lift[n]) * 170 - speed[n] * 15) * step; lift[n] += speed[n] * step; } }
      }

      // logo: letters assemble in reading order, then hop one after another every few seconds
      const logoAmt = form ? 0 : B === forms.logo ? (A === B ? 1 : T) : 0;
      rim.intensity = lerp(26, 5, logoAmt); // keep the brand colours clean of the lime light
      formed = logoAmt > 0.95 ? formed + dt : 0;

      for (let i = 0; i < N; i++) {
        const i3 = i * 3, i4 = i * 4;
        // tiles leave one after another and swing out on the way
        const part = logoAmt ? B.part[i] : -1;
        const q = part < 0 ? smooth(t * 1.5 - delay[i] * 0.5) : smooth(t * 2.2 - part * 0.17 - delay[i] * 0.15), arc = Math.sin(q * Math.PI);
        let x = lerp(A.pos[i3], B.pos[i3], q), y = lerp(A.pos[i3 + 1], B.pos[i3 + 1], q), z = lerp(A.pos[i3 + 2], B.pos[i3 + 2], q);
        x *= 1 + arc * 0.28; y *= 1 + arc * 0.28; z += arc * (delay[i] * 3.4 - 1.2);
        if (part >= 0 && !reduced) { const h = (formed - 0.8) % 4.5 - part * 0.13; if (h > 0 && h < 0.6) { const u = Math.sin((h / 0.6) * Math.PI); y += u * (part < 6 ? 0.26 : 0.06); z += u * 0.35; } }
        let glow = 0;
        const day = dayOf[i];
        if (day >= 0 && calAmt > 0.01) {
          const d = cal.days[day], f = reduced ? 0 : Math.max(0, 1 - Math.abs(arrived * 9 - 1.5 - d.col - d.row) / 2.2);
          z += (lift[day] * 0.34 + f * f * 0.5) * calAmt; glow = Math.min(1, Math.max(0, lift[day], f * f * (d.open ? 0.7 : 0))) * calAmt;
        }
        if (waveAmt > 0.01) z += waveAmt * (Math.sin(x * 0.75 + time * 1.1) * 0.34 + Math.cos(y * 0.95 - time * 0.9) * 0.3);
        if (hover > 0.01 && hx < 50) { const d = Math.hypot(x - hx, y - hy), r = lerp(0.6, 1.7, waveAmt), f = Math.max(0, 1 - d / r); z += f * f * lerp(0.35, 1.3, waveAmt) * hover; glow = f * f * waveAmt; }
        if (ring < 14 && waveAmt > 0.5) { const f = Math.max(0, 1 - Math.abs(Math.hypot(x, y) - ring) / 1.2); z += f * 1.1; glow = Math.max(glow, f); }

        pos[i3] += (x - pos[i3]) * k; pos[i3 + 1] += (y - pos[i3 + 1]) * k; pos[i3 + 2] += (z - pos[i3 + 2]) * k;
        qa.fromArray(A.quat, i4).slerp(qb.fromArray(B.quat, i4), q);
        if (arc > 0.001) qa.multiply(qb.setFromEuler(eu.set(arc * 1.6 * (delay[i] - 0.5), arc * 2.2 * delay[i], 0)));
        qg.fromArray(quat, i4).slerp(qa, k).toArray(quat, i4);
        const ks = reduced ? 1 : first ? 0 : 1 - Math.exp(-dt * (2.5 + delay[i] * 5));
        for (let c = 0; c < 3; c++) size[i3 + c] += (lerp(A.scale[i3 + c], B.scale[i3 + c], q) - size[i3 + c]) * ks;
        m4.compose(v.fromArray(pos, i3), qg, sc.set(size[i3] + 1e-4, size[i3 + 1] + 1e-4, size[i3 + 2] + 1e-4));
        mesh.setMatrixAt(i, m4);
        for (let c = 0; c < 3; c++) { const to = lerp(lerp(A.col[i3 + c], B.col[i3 + c], q), c === 0 ? lime.r : c === 1 ? lime.g : lime.b, glow * (day >= 0 && calAmt > 0.01 ? 1 : 0.9)); col[i3 + c] += (to - col[i3 + c]) * k; }
      }
      earth?.update(earthAmt, world.city, time, dt, small);
      if (face) {
        face.fade(shown);
        if (shown > 0.01) cal.days.forEach((d, n) => { const j = d.i * 3; face.numbers[n].position.set(pos[j], pos[j + 1], pos[j + 2] + size[j + 2] * 0.35 + 0.006); });
      }
      first = false;
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      gl.render(scene, camera);
    };

    const onMove = (e) => { if (e.pointerType === 'touch') return; mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -(e.clientY / window.innerHeight) * 2 + 1; mouse.on = true; };
    const onLeave = () => { mouse.on = false; mouse.x = mouse.y = 0; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el); ro.observe(document.body); // late content (pricing) moves the sections
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave);
      face?.dispose(); earth?.dispose(); geo.dispose(); mat.dispose(); mesh.dispose(); env.dispose(); pmrem.dispose(); room.dispose?.(); gl.dispose(); gl.domElement.remove();
    };
  }, [form]);

  return <div ref={holder} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 [&>canvas]:block" />;
}

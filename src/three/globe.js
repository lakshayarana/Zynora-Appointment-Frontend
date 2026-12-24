import * as THREE from 'three';
import { CITIES, cityTime } from './world.js';

export const R = 2.2; // ocean radius
const RAD = Math.PI / 180;
export const toVec = (lat, lon) => new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));
export const facing = (n) => { // tile lies flat on the surface, top edge to the north
  const east = new THREE.Vector3(0, 1, 0).cross(n).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, n.clone().cross(east), n));
};
// direction of the sun right now, so the bright half of the globe is the half that has daylight
export function sunVec(d = new Date()) {
  const day = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  return toVec(-23.44 * Math.cos(((day + 10) / 365.25) * Math.PI * 2), (12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15);
}

// Everything on the globe that is not a tile: ocean, glow, routes, the city marker and its label.
export function buildGlobe() {
  const group = new THREE.Group(), trash = [];
  const add = (geo, mat, parent = group) => { const m = new THREE.Mesh(geo, mat); parent.add(m); trash.push(geo, mat); return m; };
  add(new THREE.SphereGeometry(R, 64, 48), new THREE.MeshStandardMaterial({ color: '#10171a', roughness: 0.55, metalness: 0.1 }));
  const glow = add(new THREE.SphereGeometry(R * 1.13, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { o: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 n; varying vec3 v; uniform float o; void main(){ float f = pow(clamp(-dot(n, v) * 1.9, 0., 1.), 2.6); gl_FragColor = vec4(.784, .953, .114, f * .7 * o); }',
  }));

  const dirs = CITIES.map((c) => toVec(c.lat, c.lon));
  const routeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: 0 } },
    vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float u; uniform float t; uniform float o; void main(){ float h = fract(t); float d = h - u; float tail = d > 0. ? smoothstep(.3, 0., d) : 0.; gl_FragColor = vec4(.784,.953,.114, (.32 + tail) * o); }',
  });
  trash.push(routeMat);
  [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => {
    const ang = dirs[a].angleTo(dirs[b]), pts = [];
    for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push(dirs[a].clone().multiplyScalar(Math.sin((1 - t) * ang)).addScaledVector(dirs[b], Math.sin(t * ang)).divideScalar(Math.sin(ang)).multiplyScalar(R + 0.12 + Math.sin(t * Math.PI) * ang * 0.3)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.014, 6); trash.push(g); group.add(new THREE.Mesh(g, routeMat));
  });

  const ringMat = new THREE.MeshBasicMaterial({ color: '#c8f31d', transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const ring = add(new THREE.RingGeometry(0.86, 1, 48), ringMat);

  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 150;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const labelMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
  const label = new THREE.Sprite(labelMat); label.center.set(0.5, 0); label.renderOrder = 5; group.add(label); trash.push(tex, labelMat);
  const write = (c) => {
    const x = cv.getContext('2d'), time = cityTime(c);
    x.clearRect(0, 0, 640, 150); x.font = '600 58px Inter, system-ui, sans-serif'; x.textBaseline = 'middle';
    const a = x.measureText(c.name).width, b = x.measureText(time).width, w = a + b + 104, l = (640 - w) / 2;
    x.fillStyle = '#1c2123'; x.strokeStyle = '#4a5458'; x.lineWidth = 3; x.beginPath(); x.roundRect(l, 20, w, 106, 28); x.fill(); x.stroke();
    x.fillStyle = '#edefef'; x.fillText(c.name, l + 38, 76); x.fillStyle = '#c8f31d'; x.fillText(time, l + a + 66, 76);
    tex.needsUpdate = true;
  };

  let at = -1, pop = 0, stamp = '';
  return {
    group,
    update(amt, city, time, dt, small) {
      group.visible = amt > 0.02;
      if (!group.visible) { at = -1; return; }
      const s = Math.min(1, Math.max(0, (amt - 0.45) / 0.45)), e = s * s * (3 - 2 * s);
      group.scale.setScalar(Math.max(0.001, e));
      glow.material.uniforms.o.value = e; routeMat.uniforms.o.value = Math.max(0, e * 2 - 1); routeMat.uniforms.t.value = time * 0.32;
      const now = cityTime(CITIES[city]);
      if (at !== city || stamp !== now) { if (at !== city) pop = 0; at = city; stamp = now; write(CITIES[city]); }
      pop = Math.min(1, pop + dt * 1.6); // the label arrives as the globe finishes turning
      const n = dirs[city], show = e > 0.95 ? Math.max(0, pop * 2 - 1) : 0, wave = (time * 0.7) % 1;
      ring.position.copy(n).multiplyScalar(R + 0.13); ring.quaternion.copy(facing(n)); ring.scale.setScalar(0.08 + wave * 0.42); ringMat.opacity = (1 - wave) * e;
      const k = small ? 1.75 : 1;
      label.position.copy(n).multiplyScalar(R + 0.62); label.position.y += 0.26; label.scale.set(1.92 * k, 0.45 * k, 1); labelMat.opacity = show;
    },
    dispose: () => trash.forEach((x) => x.dispose()),
  };
}

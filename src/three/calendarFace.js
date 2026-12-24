import * as THREE from 'three';

// Printed parts of the 3D calendar: month name, weekday letters and one number per day tile.
export function buildCalendarFace(cal) {
  const group = new THREE.Group(), made = [];
  const print = (text, w, h, color, px, align = 'center') => {
    const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv);
    cv.width = Math.round(w * 220); cv.height = Math.round(h * 220);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const draw = () => {
      const c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      c.font = `600 ${px}px Inter, system-ui, sans-serif`; c.fillStyle = color; c.textBaseline = 'middle'; c.textAlign = align;
      c.fillText(text, align === 'left' ? 2 : cv.width / 2, cv.height / 2 + px * 0.04);
      tex.needsUpdate = true;
    };
    draw();
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    group.add(mesh); made.push({ mesh, mat, tex, draw });
    return mesh;
  };
  print(cal.title, 3.6, 0.5, '#edefef', 78, 'left').position.set(-0.4, 1.7, -0.1);
  [...'SMTWTFS'].forEach((d, i) => print(d, 0.4, 0.26, '#a8aeaf', 36).position.set((i - 3) * cal.cw, 1.2, -0.1));
  const numbers = cal.days.map((d) => print(String(d.num), 0.5, 0.36, d.open ? '#0a0a0b' : '#8d9698', 58));
  document.fonts?.load('600 58px Inter').then(() => made.forEach((x) => x.draw())).catch(() => {});
  return {
    group, numbers,
    fade: (o) => { group.visible = o > 0.01; made.forEach((x) => { x.mat.opacity = o; }); },
    dispose: () => made.forEach((x) => { x.mesh.geometry.dispose(); x.mat.dispose(); x.tex.dispose(); }),
  };
}

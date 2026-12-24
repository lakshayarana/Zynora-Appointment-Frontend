import { useRef } from 'react';

// Card that leans toward the pointer in 3D with a soft light glare. Children with .pop/.pop-sm float above it.
// CSS variables only (no re-renders); off for touch and for prefers-reduced-motion (see .tilt3d in index.css).
export default function Tilt({ as: Tag = 'div', max = 12, className = '', children, ...rest }) {
  const ref = useRef(null);
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const el = ref.current, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - y) * max).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * max).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.dataset.on = '';
  };
  const onLeave = () => {
    const el = ref.current;
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
    delete el.dataset.on;
  };
  return (
    <Tag ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`tilt3d ${className}`} {...rest}>
      {children}
      <span className="glare" aria-hidden="true" />
    </Tag>
  );
}

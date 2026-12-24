import { useEffect } from 'react';

/**
 * Weighted smooth scrolling. The page always follows the wheel, never locks it, and eases with a
 * critically damped spring so speed never jumps. When the visitor pauses between two 3D scenes
 * (`data-form` sections about one screen apart) it drifts on to the scene they were heading for.
 * Touch scrolling stays native; reduced motion turns all of this off.
 */
export default function useGlideScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const FOLLOW = 0.17, SETTLE = 0.42; // seconds of lag: while scrolling / while drifting to a scene
    let y = window.scrollY, target = y, speed = 0, soft = FOLLOW, dir = 1, settling = false;
    let raf = 0, last = 0, idle = 0, touching = false, touched = false, wrote = y;

    const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
    const clamp = (v) => Math.max(0, Math.min(maxY(), v));
    const stop = () => { cancelAnimationFrame(raf); raf = 0; speed = 0; settling = false; };

    const frame = (now) => {
      if (Math.abs(window.scrollY - wrote) > 3) { stop(); return; } // scrollbar, link or Home/End took over
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
      soft += ((settling ? SETTLE : FOLLOW) - soft) * Math.min(1, dt * 10);
      const w = 2 / soft, e = Math.exp(-w * dt), gap = y - target, push = (speed + w * gap) * dt;
      y = target + (gap + push) * e; speed = (speed - w * push) * e;
      if (Math.abs(target - y) < 0.3 && Math.abs(speed) < 4) { y = target; window.scrollTo(0, y); stop(); return; }
      window.scrollTo(0, y); wrote = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf) return;
      wrote = window.scrollY; last = performance.now(); raf = requestAnimationFrame(frame);
    };
    const sync = () => { if (!raf) { y = target = window.scrollY; speed = 0; } };

    // the two scenes we are between, if they are close enough to drift from one to the other
    const scenes = (at) => {
      const s = [...document.querySelectorAll('[data-form]')].map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
      const i = s.findLastIndex((v) => v <= at + 2);
      return i >= 0 && i < s.length - 1 && s[i + 1] - s[i] < window.innerHeight * 1.6 ? [s[i], s[i + 1]] : null;
    };
    const settle = () => {
      sync();
      const pair = scenes(target);
      if (!pair) return;
      const [a, b] = pair, done = (target - a) / (b - a);
      if (done < 0.01) return;
      target = clamp(dir > 0 ? (done > 0.06 ? b : a) : done < 0.94 ? a : b);
      settling = true; run();
    };
    const later = (ms) => { clearTimeout(idle); idle = setTimeout(settle, ms); };

    const onWheel = (e) => {
      if (e.ctrlKey || e.shiftKey || e.defaultPrevented || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      sync();
      if (settling) { target = y; settling = false; } // the visitor always wins over the drift
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
      dir = Math.sign(d); touched = false;
      target = clamp(target + d);
      run(); later(130);
    };
    const onKey = (e) => {
      const el = document.activeElement;
      // don't steal keys from focused controls (Space/Enter must still press buttons and links)
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(el?.tagName) || el?.isContentEditable) return;
      const page = ['PageDown', 'PageUp', ' '].includes(e.key);
      const d = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey) ? 1 : ['ArrowUp', 'PageUp', ' '].includes(e.key) ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      sync();
      if (settling) { target = y; settling = false; }
      dir = d; touched = false;
      target = clamp(target + d * (page ? window.innerHeight * 0.85 : 120));
      run(); later(130);
    };
    // touch: the browser scrolls with the finger; we only finish the last bit once it has come to rest
    const onTouchStart = () => { touching = touched = true; clearTimeout(idle); stop(); y = window.scrollY; };
    const onTouchEnd = (e) => { touching = e.touches.length > 0; if (!touching) later(160); };
    let seen = y;
    const onScroll = () => {
      const now = window.scrollY;
      if (touched && !raf) { if (now !== seen) dir = Math.sign(now - seen); if (!touching) later(160); }
      seen = now;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      stop(); clearTimeout(idle);
      window.removeEventListener('wheel', onWheel); window.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart); window.removeEventListener('touchend', onTouchEnd); window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);
}

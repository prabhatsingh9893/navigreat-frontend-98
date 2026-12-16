import React, { useEffect, useRef } from 'react';

export default function CampusScene() {
  const host = useRef(null);
  const [fallback, setFallback] = React.useState(false);
  const [useWorker, setUseWorker] = React.useState(true);
  useEffect(() => {
    const el = host.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    el.appendChild(canvas);
    const state = {
      pixelRatio: window.devicePixelRatio,
      width: el.clientWidth, height: el.clientHeight,
      reduced: motion.matches, visible: false
    };
    let worker, campus, stopped = false, started = false;
    async function start() {
      started = true;
      if (useWorker && canvas.transferControlToOffscreen && window.Worker) {
        try {
          worker = new Worker(new URL('./campus.worker.js', import.meta.url), { type: 'module' });
          worker.onerror = () => {
            if (!stopped) setUseWorker(false);
          };
          const surface = canvas.transferControlToOffscreen();
          worker.postMessage({ ...state, canvas: surface }, [surface]);
          return;
        } catch {
          worker?.terminate();
          setUseWorker(false);
          return;
        }
      }
      try {
        const { createCampus } = await import('./campusRenderer');
        if (stopped) return;
        campus = createCampus(canvas, state.pixelRatio, state.reduced);
        campus.update(state);
      } catch {
        if (!stopped) setFallback(true);
      }
    }
    function send(change) {
      if (worker) worker.postMessage(change);
      else campus?.update(change);
    }
    const resize = new ResizeObserver(() => {
      state.width = el.clientWidth;
      state.height = el.clientHeight;
      send({ width: state.width, height: state.height });
    });
    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      if (state.visible && !started) start();
      else send({ visible: state.visible });
    });
    function changeMotion() {
      state.reduced = motion.matches;
      send({ reduced: state.reduced });
    }
    function move(e) {
      const rect = el.getBoundingClientRect();
      send({ x: (e.clientX - rect.left) / rect.width - .5, y: (e.clientY - rect.top) / rect.height - .5 });
    }
    function reset() { send({ x: 0, y: 0 }); }
    resize.observe(el);
    observer.observe(el);
    motion.addEventListener('change', changeMotion);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', reset);
    return () => {
      stopped = true;
      worker?.terminate();
      campus?.dispose();
      canvas.remove();
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener('change', changeMotion);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', reset);
    };
  }, [useWorker]);
  if (fallback) return <img src="/campus-mentorship.jpg" alt="" className="w-full aspect-square object-cover rounded-3xl" />;
  return <div ref={host} aria-hidden="true" className="relative w-full aspect-square" />;
}

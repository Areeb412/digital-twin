'use client';

import { useEffect, useRef } from 'react';
import { SCENES, director, type DirectorState } from '@/lib/engine/director';
import { frameStore, isValidImage } from '@/lib/engine/frames';

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let mouseNormX = 0;
    let mouseNormY = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    let lastKey = '';

    const onMouseMove = (ev: MouseEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      mouseNormX = (ev.clientX / vw) * 2 - 1;
      mouseNormY = (ev.clientY / vh) * 2 - 1;
    };
    const onForceRedraw = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        lastKey = '';
      }
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onForceRedraw);
    window.addEventListener('pageshow', onForceRedraw);

    const drawSafeImage = (
      img: HTMLImageElement | null,
      dx: number,
      dy: number,
      dw: number,
      dh: number,
      alpha: number,
    ): boolean => {
      if (!isValidImage(img)) return false;
      try {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
        return true;
      } catch {
        ctx.restore();
        return false;
      }
    };

    const drawShotFrame = (
      shotIndex: number,
      frameValue: number,
      xAnchor: number,
      kScale: number,
      vw: number,
      vh: number,
      shiftX: number,
      baseAlpha: number,
    ): boolean => {
      const shot = frameStore.getShot(shotIndex);
      if (!shot) return false;

      const f0 = Math.max(shot.from, Math.min(shot.to, Math.floor(frameValue)));
      const f1 = Math.min(shot.to, f0 + 1);
      const frac = Math.max(0, Math.min(1, frameValue - Math.floor(frameValue)));

      const [bx, by, bw, bh] = shot.box;
      const isMobile = vw < 820;

      let scale: number;
      let offX: number;
      let offY: number;

      if (isMobile) {
        scale = Math.min((vh * 0.74) / 900, (vw * 1.05) / Math.max(1, bw));
        const usedX = 0.5;
        offY = vh - 900 * scale;
        offX = usedX * vw - shot.cx * 1600 * scale + parallaxX * 0.5 + shiftX;
      } else {
        scale = (vh * kScale) / 900;
        offY = vh - 900 * scale + parallaxY;
        offX = xAnchor * vw - shot.cx * 1600 * scale + parallaxX + shiftX;
      }

      const dx = offX + bx * scale;
      const dy = offY + by * scale;
      const dw = bw * scale;
      const dh = bh * scale;

      const img0 = frameStore.getFrameInShot(f0, shotIndex);
      let drawn = drawSafeImage(img0, dx, dy, dw, dh, baseAlpha);

      if (frac > 0.01 && f1 !== f0) {
        const img1 = frameStore.getFrameInShot(f1, shotIndex);
        if (img1 && img1 !== img0) {
          drawn = drawSafeImage(img1, dx, dy, dw, dh, baseAlpha * frac) || drawn;
        }
      }
      return drawn;
    };

    const unsub = director.subscribe((state: DirectorState) => {
      const { vw, vh } = state;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(vw * dpr));
      const targetH = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastKey = '';
      }

      const targetPx = mouseNormX * 14;
      const targetPy = mouseNormY * 14;
      parallaxX += (targetPx - parallaxX) * 0.06;
      parallaxY += (targetPy - parallaxY) * 0.06;

      if (!frameStore.manifest) {
        // Draw f000 fallback if preloaded before manifest finishes parsing; do not cache lastKey
        const f0Fallback = frameStore.frames[0] ?? null;
        if (isValidImage(f0Fallback)) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, vw, vh);
          const scale = vw < 820 ? (vh * 0.74) / 900 : (vh * state.k) / 900;
          const dw = 1600 * scale;
          const dh = 900 * scale;
          const dx = (vw < 820 ? 0.5 : state.x) * vw - dw * 0.5;
          const dy = vh - dh;
          drawSafeImage(f0Fallback, dx, dy, dw, dh, 1);
        }
        return;
      }

      const key = [
        vw,
        vh,
        dpr,
        frameStore.manifest ? 1 : 0,
        frameStore.version,
        state.loadedCount,
        state.activeIndex,
        state.currentFrame.toFixed(3),
        state.blade.active ? state.blade.t.toFixed(4) : '0',
        parallaxX.toFixed(2),
        parallaxY.toFixed(2),
      ].join('|');

      if (key === lastKey) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const { blade } = state;
      let painted = false;

      if (blade.active) {
        const prevScene = SCENES[Math.max(0, state.activeIndex - 1)];
        const currScene = SCENES[state.activeIndex];
        const { e, skew, t } = blade;

        // Outgoing shot: clipped to the polygon to the RIGHT of the blade
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(vw, 0);
        ctx.lineTo(vw, vh);
        ctx.lineTo(e - skew, vh);
        ctx.closePath();
        ctx.clip();
        painted =
          drawShotFrame(
            prevScene.shotIndex,
            blade.outFrame,
            prevScene.x,
            prevScene.k,
            vw,
            vh,
            60 * t,
            1 - 0.35 * t,
          ) || painted;
        ctx.restore();

        // Incoming shot: clipped to the polygon to the LEFT of the blade
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(0, vh);
        ctx.closePath();
        ctx.clip();
        painted =
          drawShotFrame(
            currScene.shotIndex,
            blade.inFrame,
            currScene.x,
            currScene.k,
            vw,
            vh,
            -60 * (1 - t),
            1,
          ) || painted;
        ctx.restore();

        // 90px gradient trail behind the blade + 3px glowing blade line
        const bladeColor = blade.enteringContact ? '#ffffff' : '#ff1f1f';
        const trailColor = blade.enteringContact
          ? 'rgba(255, 255, 255, 0.28)'
          : 'rgba(255, 31, 31, 0.28)';

        const grad = ctx.createLinearGradient(e - 90, vh * 0.5, e, vh * 0.5);
        grad.addColorStop(0, 'rgba(255, 31, 31, 0)');
        grad.addColorStop(1, trailColor);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(e + skew - 90, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(e - skew - 90, vh);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = bladeColor;
        ctx.lineWidth = 3;
        ctx.shadowColor = bladeColor;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();
        ctx.restore();
      } else {
        painted = drawShotFrame(
          state.currentShotIndex,
          state.currentFrame,
          state.x,
          state.k,
          vw,
          vh,
          0,
          1,
        );
      }

      if (painted) {
        lastKey = key;
      }
    });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onForceRedraw);
      window.removeEventListener('pageshow', onForceRedraw);
      unsub();
    };
  }, []);

  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
}

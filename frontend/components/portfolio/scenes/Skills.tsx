'use client';

import { useEffect, useRef } from 'react';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';
import { SkillIcon } from '@/components/portfolio/SkillIcons';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const SKILLS = DATA.skills.items;
const SPHERE_POINTS = SKILLS.map((_, i) => {
  const n = SKILLS.length;
  const y = 1 - (i / (n - 1)) * 2;
  const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = Math.PI * (3 - Math.sqrt(5)) * i;
  return {
    x: Math.cos(theta) * radiusAtY,
    y: y * 0.78,
    z: Math.sin(theta) * radiusAtY,
  };
});

export function SkillsOrbit({ layer }: { layer: 'back' | 'front' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mouseRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const autoAngleRef = useRef(0);

  useEffect(() => {
    const onMove = (ev: MouseEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      mouseRef.current.x = (ev.clientX / vw - 0.5) * 0.45;
      mouseRef.current.y = (ev.clientY / vh - 0.5) * 0.35;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useDirector((state) => {
    const wrap = containerRef.current;
    if (!wrap) return;
    const m = state.scenes.skills;
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const op = easeOutCubic(m.enter) * fadeOut;

    wrap.style.opacity = String(op);
    wrap.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
    if (op <= 0.01) return;

    autoAngleRef.current += 0.0045;
    mouseRef.current.sx += (mouseRef.current.x - mouseRef.current.sx) * 0.06;
    mouseRef.current.sy += (mouseRef.current.y - mouseRef.current.sy) * 0.06;

    const isMobile = state.vw < 820;
    const R = isMobile
      ? Math.min(state.vw * 0.36, state.vh * 0.22)
      : Math.min(state.vw * 0.27, state.vh * 0.46);
    const rotY = autoAngleRef.current + m.p * Math.PI * 5 + mouseRef.current.sx;
    const rotX = -0.28 + mouseRef.current.sy;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const cx = state.vw * 0.5;
    const cy = isMobile ? state.vh * 0.72 : state.vh * 0.5;

    for (let i = 0; i < SPHERE_POINTS.length; i++) {
      const el = chipRefs.current[i];
      if (!el) continue;
      const pt = SPHERE_POINTS[i];

      const x1 = pt.x * cosY + pt.z * sinY;
      const z1 = -pt.x * sinY + pt.z * cosY;
      const y2 = pt.y * cosX - z1 * sinX;
      const z2 = pt.y * sinX + z1 * cosX;

      const isFront = z2 >= 0;
      const showInThisLayer = (layer === 'front' && isFront) || (layer === 'back' && !isFront);
      if (!showInThisLayer) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        continue;
      }

      const depthNorm = (z2 + 1) * 0.5;
      const scale = 0.74 + depthNorm * 0.36;
      const px = cx + x1 * R;
      const py = cy + y2 * R;
      const alpha = layer === 'back' ? 0.38 + depthNorm * 0.42 : 0.78 + depthNorm * 0.22;

      el.style.visibility = 'visible';
      el.style.opacity = alpha.toFixed(3);
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    }
  });

  return (
    <div ref={containerRef} className={`skills-orbit skills-orbit--${layer}`} aria-hidden="true">
      {SKILLS.map((skill, idx) => (
        <span
          key={skill}
          ref={(el) => {
            chipRefs.current[idx] = el;
          }}
          className={`orbit-chip orbit-chip--${layer}`}
        >
          <SkillIcon name={skill} />
          <span>{skill}</span>
        </span>
      ))}
    </div>
  );
}

export function Skills() {
  const frontRef = useRef<HTMLDivElement>(null);
  const tapeTrackRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const m = state.scenes.skills;
    const front = frontRef.current;
    if (!front) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    front.style.opacity = String(op);
    front.style.transform = `translate3d(0, ${((1 - enterEased) * 20).toFixed(1)}px, 0)`;
    front.style.pointerEvents = op < 0.25 ? 'none' : 'auto';

    if (tapeTrackRef.current) {
      const shift = -m.p * 36;
      tapeTrackRef.current.style.transform = `translate3d(${shift.toFixed(2)}%, 0, 0)`;
    }
  });

  const tapeList = [...SKILLS, ...SKILLS, ...SKILLS];

  return (
    <section
      id="skills"
      ref={(el) => director.registerSection('skills', el)}
      className="scene-section scene-skills"
    >
      <div className="scene-sticky">
        <div ref={frontRef} className="skills-front">
          <div className="skills-head">
            <p className="section-label">
              <span className="section-label-num">(04)</span> — {DATA.skills.label}
            </p>
            <h2 className="skills-title">
              <span>{DATA.skills.titleLines[0]}</span>
              <span className="is-red">{DATA.skills.titleLines[1]}</span>
            </h2>
          </div>

          <div className="skills-tape" aria-hidden="true">
            <div ref={tapeTrackRef} className="skills-tape-track">
              {tapeList.map((item, idx) => (
                <span key={idx} className="skills-tape-item">
                  <span>{item}</span>
                  <span className="skills-tape-star">✦</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

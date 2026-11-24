'use client';

import { useRef } from 'react';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';
import { Odometer, type OdometerHandle } from '@/components/portfolio/Odometer';
import { TiltCard } from '@/components/portfolio/TiltCard';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

export function AboutBack() {
  const shadeRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const m = state.scenes.about;
    const el = shadeRef.current;
    if (!el) return;
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    el.style.opacity = String(op);
    el.style.transform = `translate3d(${((1 - enterEased) * -36).toFixed(1)}px, 0, 0)`;
    el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
  });

  return <div ref={shadeRef} className="about-back-shade" aria-hidden="true" />;
}

export function About() {
  const colRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const odoRefs = useRef<(OdometerHandle | null)[]>([]);

  useDirector((state) => {
    const m = state.scenes.about;
    const col = colRef.current;
    if (!col) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    col.style.opacity = String(op);
    col.style.transform = `translate3d(0, ${((1 - enterEased) * 28 - m.exit * 24).toFixed(1)}px, 0)`;
    col.style.pointerEvents = op < 0.25 ? 'none' : 'auto';

    const totalWords = DATA.about.manifesto.length;
    const revealSpan = clamp(m.enter * 0.35 + m.p * 0.72);
    for (let i = 0; i < totalWords; i++) {
      const wEl = wordRefs.current[i];
      if (!wEl) continue;
      const start = (i / totalWords) * 0.78;
      const wp = clamp((revealSpan - start) / 0.22);
      const we = easeOutCubic(wp);
      wEl.style.opacity = (0.1 + 0.9 * we).toFixed(3);
      wEl.style.transform = `translate3d(0, ${((1 - we) * 0.25).toFixed(3)}em, 0)`;
      wEl.style.filter = `blur(${((1 - we) * 4).toFixed(2)}px)`;
    }

    const odoProgress = clamp((m.enter - 0.3) * 0.5 + m.p * 1.35);
    for (let i = 0; i < odoRefs.current.length; i++) {
      odoRefs.current[i]?.setProgress(odoProgress);
    }
  });

  return (
    <section
      id="about"
      ref={(el) => director.registerSection('about', el)}
      className="scene-section scene-about"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="about-col">
          <div className="about-top">
            <p className="section-label">
              <span className="section-label-num">(01)</span> — {DATA.about.label}
            </p>
            <p className="manifesto">
              {DATA.about.manifesto.map((tok, idx) => (
                <span key={idx}>
                  <span
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    className={`manifesto-word ${tok.highlight ? 'is-red' : ''}`}
                  >
                    {tok.text}
                  </span>{' '}
                </span>
              ))}
            </p>
          </div>

          <div className="about-stats">
            {DATA.about.stats.map((stat, idx) => (
              <TiltCard key={stat.label} className="about-stat-card">
                <div className="stat-num">
                  <Odometer
                    ref={(el) => {
                      odoRefs.current[idx] = el;
                    }}
                    target={stat.value}
                    start={0}
                    suffix={stat.suffix}
                  />
                </div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-sub">{stat.sub}</div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

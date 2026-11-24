'use client';

import { useRef } from 'react';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';
import { Odometer, type OdometerHandle } from '@/components/portfolio/Odometer';

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function JourneyBack() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const yearOdoRef = useRef<OdometerHandle>(null);

  useDirector((state) => {
    const m = state.scenes.journey;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const op = easeOutCubic(m.enter) * fadeOut;
    wrap.style.opacity = String(op);
    wrap.style.visibility = op <= 0.01 ? 'hidden' : 'visible';

    yearOdoRef.current?.setProgress(clamp(m.p * 1.08));
  });

  return (
    <div ref={wrapRef} className="journey-back-wrap" aria-hidden="true">
      <div className="journey-giant-year">
        <Odometer
          ref={yearOdoRef}
          start={DATA.journey.yearStart}
          target={DATA.journey.yearEnd}
          digitCount={4}
        />
      </div>
    </div>
  );
}

export function Journey() {
  const colRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useDirector((state) => {
    const m = state.scenes.journey;
    const col = colRef.current;
    if (!col) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    col.style.opacity = String(op);
    col.style.transform = `translate3d(0, ${((1 - enterEased) * 26 - m.exit * 20).toFixed(1)}px, 0)`;
    col.style.pointerEvents = op < 0.25 ? 'none' : 'auto';

    const drawP = clamp(m.enter * 0.25 + m.p * 0.9);
    if (lineRef.current) {
      lineRef.current.style.strokeDashoffset = (1 - drawP).toFixed(4);
    }

    const count = DATA.journey.items.length;
    for (let i = 0; i < count; i++) {
      const orderFromBottom = count - 1 - i;
      const threshold = orderFromBottom * 0.26;
      const ip = clamp((drawP - threshold) / 0.3);
      const ie = easeOutCubic(ip);

      const el = itemRefs.current[i];
      if (el) {
        const rotY = -55 * (1 - ie);
        el.style.opacity = ie.toFixed(3);
        el.style.transform = `perspective(900px) rotateY(${rotY.toFixed(2)}deg) translate3d(0, ${((1 - ie) * 18).toFixed(1)}px, 0)`;
      }

      const node = nodeRefs.current[i];
      if (node) {
        node.classList.toggle('is-active', ip >= 0.6);
      }
    }
  });

  return (
    <section
      id="journey"
      ref={(el) => director.registerSection('journey', el)}
      className="scene-section scene-journey"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="journey-col">
          <p className="section-label">
            <span className="section-label-num">(03)</span> — {DATA.journey.label}
          </p>
          <h2 className="journey-title">
            <span>{DATA.journey.titleLines[0]}</span>
            <span className="is-red">{DATA.journey.titleLines[1]}</span>
          </h2>

          <div className="journey-timeline">
            <div className="journey-track" aria-hidden="true">
              <svg className="journey-svg" viewBox="0 0 2 100" preserveAspectRatio="none">
                <path
                  ref={lineRef}
                  d="M1 100 L1 0"
                  pathLength={1}
                  stroke="#ff1f1f"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
              </svg>
            </div>

            <div className="journey-items">
              {DATA.journey.items.map((item, idx) => (
                <div
                  key={item.title}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className="journey-item"
                >
                  <span
                    ref={(el) => {
                      nodeRefs.current[idx] = el;
                    }}
                    className="journey-node"
                    aria-hidden="true"
                  />
                  <span className="journey-year">{item.year}</span>
                  <h3 className="journey-role">{item.title}</h3>
                  <p className="journey-org">{item.org}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

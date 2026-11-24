'use client';

import { useRef } from 'react';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function Awards() {
  const colRef = useRef<HTMLDivElement>(null);
  const counterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cylRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const m = state.scenes.awards;
    const col = colRef.current;
    if (!col) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    col.style.opacity = String(op);
    col.style.pointerEvents = op < 0.25 ? 'none' : 'auto';

    const flipDriver = clamp(m.enter * 0.55 + m.p * 0.9);
    for (let i = 0; i < DATA.awards.counters.length; i++) {
      const cEl = counterRefs.current[i];
      if (!cEl) continue;
      const start = i * 0.1;
      const cp = clamp((flipDriver - start) / 0.35);
      const ce = easeOutCubic(cp);
      const rotX = -100 * (1 - ce);
      cEl.style.opacity = ce.toFixed(3);
      cEl.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg)`;
    }

    if (cylRef.current) {
      const n = DATA.awards.certifications.length;
      const maxDeg = 360 - 360 / n;
      const rotY = -m.p * maxDeg;
      const mobScale = state.vw < 820 ? ' scale(0.48)' : '';
      cylRef.current.style.transform = `translateZ(-460px) rotateX(-14deg) rotateY(${rotY.toFixed(2)}deg)${mobScale}`;
    }
  });

  const certs = DATA.awards.certifications;
  const n = certs.length;

  return (
    <section
      id="awards"
      ref={(el) => director.registerSection('awards', el)}
      className="scene-section scene-awards"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="awards-col">
          <p className="section-label">
            <span className="section-label-num">(05)</span> — {DATA.awards.label}
          </p>

          <div className="awards-counters">
            {DATA.awards.counters.map((c, idx) => (
              <div
                key={c.label}
                ref={(el) => {
                  counterRefs.current[idx] = el;
                }}
                className={`award-counter-card ${idx % 2 === 0 ? 'is-red' : 'is-black'}`}
              >
                <div className="award-counter-val">
                  <span>{c.value}</span>
                  <span className="award-counter-suffix">{c.suffix}</span>
                </div>
                <div className="award-counter-label">{c.label}</div>
                <div className="award-counter-sub">{c.sub}</div>
              </div>
            ))}
          </div>

          <div className="certs-stage">
            <div ref={cylRef} className="certs-cylinder">
              {certs.map((cert, idx) => {
                const angle = (360 / n) * idx;
                const isRed = idx % 3 === 0;
                return (
                  <div
                    key={cert.title}
                    className="cert-card-slot"
                    style={{
                      transform: `rotateY(${angle.toFixed(2)}deg) translateZ(460px)`,
                    }}
                  >
                    <a
                      href={cert.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="Cert"
                      className={`cert-face cert-face--front ${isRed ? 'is-red' : ''}`}
                    >
                      <div className="cert-face-top">
                        <span className="cert-date">{cert.date}</span>
                        <span className="cert-seal" aria-hidden="true">
                          ✓
                        </span>
                      </div>
                      <div>
                        <div className="cert-issuer">{cert.issuer}</div>
                        <h3 className="cert-title">{cert.title}</h3>
                      </div>
                    </a>
                    <div className="cert-face cert-face--back" aria-hidden="true">
                      <span className="cert-back-mark">CERTIFIED</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

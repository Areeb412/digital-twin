'use client';

import { useRef } from 'react';
import { DATA, type ProjectItem } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function WorkBack() {
  const floorRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const m = state.scenes.work;
    const el = floorRef.current;
    if (!el) return;
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const op = easeOutCubic(m.enter) * fadeOut;
    el.style.opacity = String(op);
    el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
    el.style.backgroundPosition = `0px ${(m.p * 360).toFixed(1)}px`;
  });

  return (
    <div className="work-back-wrap" aria-hidden="true">
      <div ref={floorRef} className="work-grid-floor" />
    </div>
  );
}

function ProjectVisual({ project }: { project: ProjectItem }) {
  if (project.visual === 'gauge') {
    return (
      <div className="proj-visual proj-visual--gauge" aria-hidden="true">
        <div className="gauge-ring">
          <div className="gauge-arc" />
          <div className="gauge-core">
            <span className="gauge-val">{project.visualMetric ?? 'RAG'}</span>
            <span className="gauge-sub">{project.visualSub ?? 'VERIFIED'}</span>
          </div>
        </div>
        <div className="gauge-bars">
          <span style={{ width: '88%' }} />
          <span style={{ width: '74%' }} />
          <span style={{ width: '94%' }} />
        </div>
      </div>
    );
  }
  if (project.visual === 'heatmap') {
    const opacities = [0.25, 0.72, 0.45, 0.95, 0.35, 0.85, 0.62, 0.9, 0.3, 0.78, 0.55, 0.98];
    return (
      <div className="proj-visual proj-visual--heatmap" aria-hidden="true">
        <div className="heatmap-grid">
          {opacities.map((op, i) => (
            <span
              key={i}
              className="heatmap-cell"
              style={{
                opacity: op,
                animationDelay: `${(i * 0.14).toFixed(2)}s`,
              }}
            />
          ))}
        </div>
        <div className="heatmap-caption">
          {project.visualCaption ?? 'EVIDENCE · REWRITE · FALLBACK'}
        </div>
      </div>
    );
  }
  const lines = project.visualLines ?? project.chips.slice(0, 3);
  return (
    <div className="proj-visual proj-visual--chat" aria-hidden="true">
      <div className="chat-mock">
        <div className="chat-bubble chat-bubble--in">{lines[0]}</div>
        <div className="chat-bubble chat-bubble--out">{lines[1]}</div>
        <div className="chat-bubble chat-bubble--in">{lines[2]}</div>
      </div>
    </div>
  );
}

export function Work({ onAskTwin }: { onAskTwin?: (prompt: string) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useDirector((state) => {
    const m = state.scenes.work;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const enterEased = easeOutCubic(m.enter);
    const op = enterEased * fadeOut;
    wrap.style.opacity = String(op);
    wrap.style.pointerEvents = op < 0.25 ? 'none' : 'auto';

    if (deckRef.current) {
      const entryY = (1 - enterEased) * 14;
      const entryRotY = (1 - enterEased) * -25;
      deckRef.current.style.transform = `translate3d(0, ${entryY.toFixed(2)}vh, 0) rotateY(${entryRotY.toFixed(2)}deg)`;
    }

    const total = DATA.work.projects.length;
    const segCount = total - 1;
    const scaled = clamp(m.p, 0, 1) * segCount;
    const baseIdx = Math.min(segCount - 1, Math.floor(scaled));
    const rawFrac = scaled - baseIdx;
    const dwellFrac = clamp((rawFrac - 0.22) / 0.56);
    const q = m.p >= 1 ? segCount : baseIdx + easeInOutCubic(dwellFrac);

    const activeIdx = Math.min(total - 1, Math.round(q));
    if (counterRef.current) {
      counterRef.current.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${clamp((q + 1) / total).toFixed(4)})`;
    }

    for (let i = 0; i < total; i++) {
      const cEl = cardRefs.current[i];
      if (!cEl) continue;
      const d = q - i;

      if (d < 0) {
        const z = d * 300;
        const y = -d * 3.2;
        const cardOp = clamp(1 + d * 0.45);
        cEl.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px)`;
        cEl.style.opacity = cardOp.toFixed(3);
        cEl.style.zIndex = String(total - i);
        cEl.style.pointerEvents = Math.abs(d) < 0.35 ? 'auto' : 'none';
      } else {
        const z = d * 900;
        const y = -12 * d;
        const rotX = 28 * d;
        const cardOp = clamp(1 - 1.8 * d);
        cEl.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg)`;
        cEl.style.opacity = cardOp.toFixed(3);
        cEl.style.zIndex = String(total + 5 - i);
        cEl.style.pointerEvents = cardOp > 0.4 ? 'auto' : 'none';
      }
    }
  });

  return (
    <section
      id="work"
      ref={(el) => director.registerSection('work', el)}
      className="scene-section scene-work"
    >
      <div className="scene-sticky">
        <div ref={wrapRef} className="work-front">
          <div className="work-header">
            <p className="section-label">
              <span className="section-label-num">(02)</span> — {DATA.work.label}
            </p>
            <div className="work-counter-row">
              <span ref={counterRef} className="work-counter">
                01 / 06
              </span>
              <span className="work-bar">
                <span ref={barFillRef} className="work-bar-fill" />
              </span>
            </div>
          </div>

          <div ref={deckRef} className="work-deck">
            {DATA.work.projects.map((proj, idx) => (
              <div
                key={proj.num}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="work-card"
              >
                <div className="work-card-left">
                  <div className="work-card-meta">
                    <span className="work-card-num">{proj.num}</span>
                    <span className="work-card-cat">{proj.category}</span>
                  </div>
                  <h2 className="work-card-title">{proj.name}</h2>
                  <p className="work-card-desc">{proj.description}</p>
                  <div className="work-card-chips">
                    {proj.chips.map((c) => (
                      <span key={c} className="work-chip">
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="work-card-actions">
                    <a
                      href={proj.href}
                      target="_blank"
                      rel="noreferrer"
                      className="work-card-link"
                      data-cursor="Open"
                    >
                      View on GitHub ↗
                    </a>
                    {onAskTwin ? (
                      <button
                        type="button"
                        onClick={() =>
                          onAskTwin(`Walk me through ${proj.name} and its architecture.`)
                        }
                        className="work-card-ask"
                        data-cursor="Twin"
                      >
                        Ask Twin →
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="work-card-right">
                  <ProjectVisual project={proj} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

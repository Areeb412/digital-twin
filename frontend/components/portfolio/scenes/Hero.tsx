'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector, useIntro } from '@/lib/engine/hooks';
import { MagneticButton } from '@/components/portfolio/Chrome';

const NAME_LETTERS = DATA.identity.firstName.split('');

export function HeroBack() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const introDone = useRef(false);

  useIntro(() => {
    const els = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
    gsap.fromTo(
      els,
      { yPercent: 115, rotateX: -80, opacity: 0 },
      {
        yPercent: 0,
        rotateX: 0,
        opacity: 1,
        stagger: 0.07,
        duration: 1.6,
        ease: 'expo.out',
        onComplete: () => {
          introDone.current = true;
        },
      },
    );
  });

  useDirector((state) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const m = state.scenes.hero;
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    wrap.style.opacity = String(fadeOut);
    wrap.style.visibility = fadeOut <= 0.01 ? 'hidden' : 'visible';

    if (introDone.current) {
      for (let i = 0; i < letterRefs.current.length; i++) {
        const el = letterRefs.current[i];
        if (!el) continue;
        const dir = i % 2 === 0 ? -1 : 1;
        el.style.transform = `translate3d(0, ${(dir * m.p * 28).toFixed(1)}px, 0)`;
      }
    }
  });

  return (
    <div ref={wrapRef} className="hero-back-wrap">
      <div className="hero-giant-name" aria-hidden="true">
        {NAME_LETTERS.map((ch, idx) => (
          <span key={idx} className="hero-letter-mask">
            <span
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="hero-letter"
            >
              {ch}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const introLine1Ref = useRef<HTMLSpanElement>(null);
  const introLine2Ref = useRef<HTMLSpanElement>(null);
  const introSubRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);

  useIntro(() => {
    const targets = [introLine1Ref.current, introLine2Ref.current, introSubRef.current].filter(
      Boolean,
    );
    gsap.fromTo(
      targets,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 1.35,
        ease: 'expo.out',
        delay: 0.12,
      },
    );
  });

  useDirector((state) => {
    const m = state.scenes.hero;
    const content = contentRef.current;
    if (content) {
      const fadeOut = Math.max(0, 1 - m.exit * 2.4);
      content.style.opacity = String(fadeOut);
      content.style.transform = `translate3d(0, ${(-m.exit * 42).toFixed(1)}px, 0)`;
      content.style.pointerEvents = fadeOut < 0.25 ? 'none' : 'auto';
    }
    if (highlightRef.current) {
      const scale = Math.max(0.08, Math.min(1, 0.12 + m.p * 0.88));
      highlightRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
    }
  });

  return (
    <section
      id="hero"
      ref={(el) => {
        sectionRef.current = el;
        director.registerSection('hero', el);
      }}
      className="scene-section scene-hero"
    >
      <div className="scene-sticky">
        <div ref={contentRef} className="hero-front">
          <p className="hero-kicker">
            Hi, I&apos;m <strong className="hero-kicker-name">{DATA.identity.fullName}</strong> —
          </p>

          <h1 className="hero-title">
            <span className="line-mask">
              <span ref={introLine1Ref} className="line-inner">
                {DATA.identity.roleLines[0]}
              </span>
            </span>
            <span className="line-mask">
              <span ref={introLine2Ref} className="line-inner line-red">
                {DATA.identity.roleLines[1]}
              </span>
            </span>
          </h1>

          <div ref={introSubRef} className="hero-sub-wrap">
            <p className="hero-desc">
              {DATA.identity.tagline}
              <span ref={highlightRef} className="hero-highlighter" aria-hidden="true" />
            </p>

            <div className="hero-actions">
              <MagneticButton
                variant="red"
                onClick={() => director.scrollToScene('work')}
                cursorLabel="Go"
              >
                See my work ↘
              </MagneticButton>
              <MagneticButton
                variant="outline"
                href="/resume.pdf"
                download
                cursorLabel="PDF"
              >
                Download résumé
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

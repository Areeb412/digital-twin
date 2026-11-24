'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { DATA } from '@/lib/portfolio-data';
import { SCENES, director } from '@/lib/engine/director';
import { frameStore } from '@/lib/engine/frames';
import { useDirector, useMagnetic } from '@/lib/engine/hooks';

interface MagneticButtonProps {
  children: ReactNode;
  variant?: 'red' | 'outline';
  href?: string;
  download?: boolean;
  target?: string;
  onClick?: () => void;
  cursorLabel?: string;
  className?: string;
}

export function MagneticButton({
  children,
  variant = 'red',
  href,
  download,
  target,
  onClick,
  cursorLabel = 'Go',
  className = '',
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  useMagnetic(btnRef, 0.35);

  const inner = (
    <>
      <span className="btn-fill" aria-hidden="true" />
      <span className="btn-roll">
        <span className="btn-roll-track">
          <span className="btn-roll-item">{children}</span>
          <span className="btn-roll-item" aria-hidden="true">
            {children}
          </span>
        </span>
      </span>
    </>
  );

  const cls = `mag-btn mag-btn--${variant} ${className}`;

  if (href) {
    return (
      <a
        ref={btnRef}
        href={href}
        download={download}
        target={target}
        rel={target === '_blank' ? 'noreferrer' : undefined}
        onClick={onClick}
        className={cls}
        data-cursor={cursorLabel}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      className={cls}
      data-cursor={cursorLabel}
    >
      {inner}
    </button>
  );
}

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const bottomHalfRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const bottomLineRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const state = { val: 0 };
    let target = 0;
    let finished = false;
    let tween: gsap.core.Tween | null = null;

    const finish = () => {
      if (finished) return;
      finished = true;

      const tl = gsap.timeline({
        onComplete: () => {
          if (rootRef.current) rootRef.current.style.display = 'none';
          director.startScroll();
        },
      });

      tl.to([topLineRef.current, bottomLineRef.current], {
        yPercent: -110,
        opacity: 0,
        duration: 0.22,
        ease: 'power3.in',
      })
        .to(
          counterRef.current,
          {
            opacity: 0,
            scale: 0.96,
            duration: 0.2,
            ease: 'power2.in',
          },
          '<0.03',
        )
        .add(() => {
          director.emitIntro();
        })
        .to(
          topHalfRef.current,
          {
            yPercent: -100,
            duration: 0.55,
            ease: 'expo.inOut',
          },
          '>-0.02',
        )
        .to(
          bottomHalfRef.current,
          {
            yPercent: 100,
            duration: 0.55,
            ease: 'expo.inOut',
          },
          '<',
        );
    };

    const unsub = frameStore.onProgress((_loaded, _total, p) => {
      target = Math.max(target, Math.round(p * 100));
      tween?.kill();
      tween = gsap.to(state, {
        val: target,
        duration: 0.2,
        ease: 'power2.out',
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = String(Math.round(state.val)).padStart(3, '0');
          }
        },
        onComplete: () => {
          if (target >= 100) {
            finish();
          }
        },
      });
    });

    frameStore.waitUntilReady().then(() => {
      target = 100;
      tween?.kill();
      tween = gsap.to(state, {
        val: 100,
        duration: 0.18,
        ease: 'power2.out',
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = String(Math.round(state.val)).padStart(3, '0');
          }
        },
        onComplete: finish,
      });
    });

    return () => {
      unsub();
      tween?.kill();
    };
  }, []);

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div ref={topHalfRef} className="preloader-half preloader-half--top" />
      <div ref={bottomHalfRef} className="preloader-half preloader-half--bottom" />
      <div ref={centerRef} className="preloader-center">
        <div className="preloader-line-mask">
          <div ref={topLineRef} className="preloader-mono">
            {DATA.identity.fullName} — PORTFOLIO
          </div>
        </div>
        <div ref={counterRef} className="preloader-counter">
          000
        </div>
        <div className="preloader-line-mask">
          <div ref={bottomLineRef} className="preloader-mono">
            INITIALIZING SCROLL ENGINE · 240 FRAMES
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hud() {
  const hudRef = useRef<HTMLElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pctRef = useRef<HTMLSpanElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);

  useDirector((state) => {
    const hud = hudRef.current;
    if (!hud) return;

    const onRed =
      state.activeId === 'contact' &&
      (!state.blade.active || state.blade.t > 0.6);

    hud.classList.toggle('hud--on-red', onRed);

    for (let i = 0; i < SCENES.length; i++) {
      const btn = pillRefs.current[i];
      if (!btn) continue;
      btn.classList.toggle('is-active', i === state.activeIndex);
    }

    const pct = Math.round(state.scrollProgress * 100);
    if (pctRef.current) {
      pctRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
    }
    if (railFillRef.current) {
      railFillRef.current.style.transform = `scaleY(${state.scrollProgress.toFixed(4)})`;
    }
  });

  return (
    <header ref={hudRef} className="hud">
      <button
        type="button"
        className="hud-logo"
        onClick={() => director.scrollToTop()}
        data-cursor="Top"
      >
        <span className="hud-logo-name">{DATA.identity.logoName}</span>
        <span className="hud-logo-reg">®</span>
      </button>

      <nav className="hud-nav" aria-label="Scene navigation">
        {SCENES.map((scene, idx) => (
          <button
            key={scene.id}
            ref={(el) => {
              pillRefs.current[idx] = el;
            }}
            type="button"
            className={`hud-pill ${idx === 0 ? 'is-active' : ''}`}
            onClick={() => director.scrollToScene(scene.id)}
          >
            {scene.label}
          </button>
        ))}
      </nav>

      <div className="hud-progress" aria-hidden="true">
        <span ref={pctRef} className="hud-pct">
          00%
        </span>
        <span className="hud-rail">
          <span ref={railFillRef} className="hud-rail-fill" />
        </span>
      </div>
    </header>
  );
}

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 820) {
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let rafId = 0;

    const showCursor = () => {
      if (!visible) {
        visible = true;
        document.body.classList.add('has-custom-cursor');
        if (dotRef.current) dotRef.current.style.opacity = '1';
        if (ringRef.current) ringRef.current.style.opacity = '1';
      }
    };

    const hideCursor = () => {
      visible = false;
      document.body.classList.remove('has-custom-cursor');
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const updateFromPointer = (clientX: number, clientY: number, elTarget: EventTarget | null) => {
      if (window.innerWidth < 820) {
        hideCursor();
        return;
      }

      targetX = clientX;
      targetY = clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
      }
      showCursor();

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      const rawEl = elTarget as HTMLElement | null;
      const cursorTarget = rawEl?.closest('[data-cursor]') as HTMLElement | null;
      const interactiveTarget = rawEl?.closest('a, button') as HTMLElement | null;

      if (ringRef.current && labelRef.current) {
        if (cursorTarget) {
          const txt = cursorTarget.getAttribute('data-cursor') || 'Go';
          ringRef.current.classList.add('is-active');
          ringRef.current.classList.remove('is-hover');
          dotRef.current?.classList.add('is-hidden');
          labelRef.current.textContent = txt;
        } else if (interactiveTarget) {
          ringRef.current.classList.remove('is-active');
          ringRef.current.classList.add('is-hover');
          dotRef.current?.classList.remove('is-hidden');
          labelRef.current.textContent = '';
        } else {
          ringRef.current.classList.remove('is-active', 'is-hover');
          dotRef.current?.classList.remove('is-hidden');
          labelRef.current.textContent = '';
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') {
        hideCursor();
        return;
      }
      updateFromPointer(ev.clientX, ev.clientY, ev.target);
    };

    const onMouseMove = (ev: MouseEvent) => {
      updateFromPointer(ev.clientX, ev.clientY, ev.target);
    };

    const onTouchStart = () => {
      hideCursor();
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    document.documentElement.addEventListener('mouseleave', hideCursor);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchStart);
      document.documentElement.removeEventListener('mouseleave', hideCursor);
      document.body.classList.remove('has-custom-cursor');
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="cursor-label" />
      </div>
    </>
  );
}

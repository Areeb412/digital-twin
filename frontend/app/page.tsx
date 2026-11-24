'use client';

import { useEffect, useRef, useState } from 'react';
import Twin from '@/components/twin';
import { TWIN_QUESTION_CHIPS } from '@/lib/constants';
import { applyManifestToScenes, director } from '@/lib/engine/director';
import { frameStore } from '@/lib/engine/frames';
import { useDirector } from '@/lib/engine/hooks';
import { Stage } from '@/components/portfolio/Stage';
import { Cursor, Hud, Preloader } from '@/components/portfolio/Chrome';
import { Hero, HeroBack } from '@/components/portfolio/scenes/Hero';
import { About, AboutBack } from '@/components/portfolio/scenes/About';
import { Work, WorkBack } from '@/components/portfolio/scenes/Work';
import { Journey, JourneyBack } from '@/components/portfolio/scenes/Journey';
import { Skills, SkillsOrbit } from '@/components/portfolio/scenes/Skills';
import { Awards } from '@/components/portfolio/scenes/Awards';
import { Contact, ContactBack } from '@/components/portfolio/scenes/Contact';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function HomePage() {
  const [isTwinOpen, setIsTwinOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const wasTwinOpenRef = useRef(false);

  useEffect(() => {
    director.init();
    frameStore.start().catch((err) => {
      console.error('Frame loader error:', err);
    });
    // Silently pre-warm the Render backend while visitor browses the portfolio
    fetch(`${API_BASE}/health`).catch(() => {});
    const unsub = frameStore.onProgress(() => {
      if (frameStore.manifest) {
        applyManifestToScenes(frameStore.manifest);
        unsub();
      }
    });
    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('twin-open', isTwinOpen);
    if (isTwinOpen) {
      wasTwinOpenRef.current = true;
      director.pauseScroll();
    } else if (wasTwinOpenRef.current) {
      wasTwinOpenRef.current = false;
      director.resumeScroll();
    }
    return () => {
      document.body.classList.remove('twin-open');
    };
  }, [isTwinOpen]);

  useDirector((state) => {
    const fab = fabRef.current;
    if (!fab) return;
    const onRed =
      state.activeId === 'contact' &&
      (!state.blade.active || state.blade.t > 0.6);
    fab.classList.toggle('twin-fab--on-red', onRed);
  });

  const openTwinWithPrompt = (promptText?: string) => {
    if (promptText) {
      setPendingPrompt(promptText);
    }
    setIsTwinOpen(true);
  };

  return (
    <div className="app-root">
      {/* z0: Fixed behind-the-person layer */}
      <div className="layer-back" aria-hidden="true">
        <HeroBack />
        <AboutBack />
        <WorkBack />
        <JourneyBack />
        <SkillsOrbit layer="back" />
        <ContactBack />
      </div>

      {/* z1: Fixed full-viewport canvas */}
      <Stage />

      {/* z2: Fixed front-of-person orbit half */}
      <div className="layer-front" aria-hidden="true">
        <SkillsOrbit layer="front" />
      </div>

      {/* z3: Scrollable main scenes */}
      <main className="scenes-main">
        <Hero />
        <About />
        <Work onAskTwin={(prompt) => openTwinWithPrompt(prompt)} />
        <Journey />
        <Skills />
        <Awards />
        <Contact onOpenTwin={() => openTwinWithPrompt()} />
      </main>

      {/* z50: Global HUD */}
      <Hud />

      {/* z60: Floating AI Twin launcher with circular avatar */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => openTwinWithPrompt()}
        className="twin-fab"
        data-cursor="Twin"
        data-testid="floating-twin"
      >
        <span className="twin-fab-dot" aria-hidden="true">
          <span className="twin-fab-dot-ping" />
          <span className="twin-fab-dot-core" />
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/avatar-circle.png"
          alt=""
          className="h-6 w-6 rounded-full object-cover"
        />
        <span>Talk to AI Twin</span>
      </button>

      {/* z90+: Custom Cursor & Preloader */}
      <Cursor />
      <Preloader />

      {/* AI Digital Twin Modal — unified pinned header & spacious scrollable chat */}
      {isTwinOpen ? (
        <div
          className="twin-modal-scope fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-3 py-3 backdrop-blur-md sm:px-5 sm:py-5"
          data-lenis-prevent
          data-testid="twin-modal"
        >
          <button
            type="button"
            aria-label="Close twin"
            onClick={() => setIsTwinOpen(false)}
            className="absolute inset-0 border-0 bg-transparent"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Digital Twin"
            className="relative z-10 flex h-[min(92vh,880px)] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-black/12 bg-white shadow-[0_38px_110px_-24px_rgba(13,13,13,0.34)] animate-rise-soft"
          >
            <Twin
              title="AREEB'S DIGITAL TWIN"
              subtitle="Agentic RAG · Verified Citations"
              starterPrompts={TWIN_QUESTION_CHIPS}
              initialPrompt={pendingPrompt}
              onInitialPromptConsumed={() => setPendingPrompt(null)}
              onClose={() => setIsTwinOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

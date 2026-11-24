'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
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

      {/* AI Digital Twin Modal — styled to match the editorial white/red/ink portfolio */}
      {isTwinOpen ? (
        <div
          className="twin-modal-scope fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-3 py-4 backdrop-blur-md sm:px-4 sm:py-6"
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
            className="relative z-10 flex h-[min(90vh,840px)] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-black/12 bg-white shadow-[0_38px_110px_-24px_rgba(13,13,13,0.34)] animate-rise-soft"
          >
            <div className="flex items-center justify-between border-b border-black/8 bg-white px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/avatar-circle.png"
                    alt="Muhammad Rana Areeb Sajid"
                    className="h-11 w-11 rounded-full object-cover shadow-sm"
                  />
                  <span
                    className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-[#ff1f1f]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#5e5e5e]">
                    <span className="font-semibold text-[#ff1f1f]">(AI)</span> — Conversation Mode
                  </p>
                  <h3 className="twin-anton text-[20px] leading-none tracking-[0.01em] text-[#0d0d0d] uppercase sm:text-[24px]">
                    AREEB&apos;S <span className="text-[#ff1f1f]">DIGITAL TWIN</span>
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTwinOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/12 bg-[#f8f8f9] text-[#0d0d0d] transition-colors hover:border-[#ff1f1f] hover:bg-[#ff1f1f] hover:text-white"
                data-testid="twin-close"
                aria-label="Close AI Digital Twin"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 bg-[#f5f5f6] p-2.5 sm:p-3.5">
              <Twin
                title="Areeb's AI Digital Twin"
                subtitle="Agentic RAG · Hybrid Search & Citations"
                starterPrompts={TWIN_QUESTION_CHIPS}
                initialPrompt={pendingPrompt}
                onInitialPromptConsumed={() => setPendingPrompt(null)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

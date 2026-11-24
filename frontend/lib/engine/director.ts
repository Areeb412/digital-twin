'use client';

import gsap from 'gsap';
import Lenis from 'lenis';
import { frameStore, type FrameManifest } from './frames';

export type SceneId =
  | 'hero'
  | 'about'
  | 'work'
  | 'journey'
  | 'skills'
  | 'awards'
  | 'contact';

export interface SceneDef {
  id: SceneId;
  label: string;
  shotIndex: number;
  from: number;
  to: number;
  x: number;
  k: number;
}

export interface SceneMetrics {
  id: SceneId;
  top: number;
  height: number;
  enter: number;
  p: number;
  exit: number;
  vis: number;
}

export interface BladeState {
  active: boolean;
  t: number;
  enteringContact: boolean;
  outShotIndex: number;
  outFrame: number;
  inShotIndex: number;
  inFrame: number;
  skew: number;
  e: number;
}

export interface DirectorState {
  y: number;
  maxY: number;
  scrollProgress: number;
  vw: number;
  vh: number;
  activeIndex: number;
  activeId: SceneId;
  currentShotIndex: number;
  currentFrame: number;
  x: number;
  k: number;
  blade: BladeState;
  scenes: Record<SceneId, SceneMetrics>;
  loadedCount: number;
}

export const SCENES: SceneDef[] = [
  { id: 'hero', label: 'Hello', shotIndex: 0, from: 0, to: 52, x: 0.70, k: 1.0 },
  { id: 'about', label: 'About', shotIndex: 1, from: 53, to: 106, x: 0.27, k: 1.0 },
  { id: 'work', label: 'Work', shotIndex: 2, from: 107, to: 185, x: 0.77, k: 0.86 },
  { id: 'journey', label: 'Journey', shotIndex: 3, from: 186, to: 217, x: 0.26, k: 1.0 },
  { id: 'skills', label: 'Toolkit', shotIndex: 3, from: 218, to: 230, x: 0.50, k: 0.98 },
  { id: 'awards', label: 'Awards', shotIndex: 3, from: 231, to: 239, x: 0.75, k: 1.0 },
  { id: 'contact', label: 'Contact', shotIndex: 0, from: 52, to: 0, x: 0.50, k: 1.0 },
];

export function applyManifestToScenes(manifest: FrameManifest): void {
  const s1 = manifest.shots[0];
  const s2 = manifest.shots[1];
  const s3 = manifest.shots[2];
  const s4 = manifest.shots[3];
  if (!s1 || !s2 || !s3 || !s4) return;

  const s4Len = s4.to - s4.from + 1;
  const s4Cut1 = s4.from + Math.max(1, Math.round(s4Len * 0.6)) - 1;
  const s4Cut2 = Math.min(s4.to - 1, s4Cut1 + Math.max(1, Math.round(s4Len * 0.25)));

  SCENES[0].from = s1.from;
  SCENES[0].to = s1.to;
  SCENES[1].from = s2.from;
  SCENES[1].to = s2.to;
  SCENES[2].from = s3.from;
  SCENES[2].to = s3.to;
  SCENES[3].from = s4.from;
  SCENES[3].to = s4Cut1;
  SCENES[4].from = Math.min(s4.to, s4Cut1 + 1);
  SCENES[4].to = s4Cut2;
  SCENES[5].from = Math.min(s4.to, s4Cut2 + 1);
  SCENES[5].to = s4.to;
  SCENES[6].from = s1.to;
  SCENES[6].to = s1.from;
}

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

type TickSubscriber = (state: DirectorState) => void;
type IntroSubscriber = () => void;

class Director {
  private lenis: Lenis | null = null;
  private sections = new Map<SceneId, HTMLElement>();
  private layout = new Map<SceneId, { top: number; height: number }>();
  private resizeObserver: ResizeObserver | null = null;
  private subscribers = new Set<TickSubscriber>();
  private introSubscribers = new Set<IntroSubscriber>();
  private introFired = false;
  private started = false;
  private tickerCb: ((time: number) => void) | null = null;

  state: DirectorState;

  constructor() {
    const emptyScenes = {} as Record<SceneId, SceneMetrics>;
    for (const s of SCENES) {
      emptyScenes[s.id] = {
        id: s.id,
        top: 0,
        height: 900,
        enter: s.id === 'hero' ? 1 : 0,
        p: 0,
        exit: 0,
        vis: s.id === 'hero' ? 1 : 0,
      };
    }
    this.state = {
      y: 0,
      maxY: 1,
      scrollProgress: 0,
      vw: 1600,
      vh: 900,
      activeIndex: 0,
      activeId: 'hero',
      currentShotIndex: 0,
      currentFrame: 0,
      x: SCENES[0].x,
      k: SCENES[0].k,
      blade: {
        active: false,
        t: 0,
        enteringContact: false,
        outShotIndex: 0,
        outFrame: 0,
        inShotIndex: 0,
        inFrame: 0,
        skew: 0,
        e: 0,
      },
      scenes: emptyScenes,
      loadedCount: 0,
    };
  }

  init(): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    this.lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    this.lenis.stop();

    gsap.ticker.lagSmoothing(0);
    this.tickerCb = (time: number) => {
      this.lenis?.raf(time * 1000);
      this.tick();
    };
    gsap.ticker.add(this.tickerCb);

    this.resizeObserver = new ResizeObserver(() => this.measureLayout());
    for (const el of this.sections.values()) {
      this.resizeObserver.observe(el);
    }
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.measureLayout();
    this.tick();
  }

  private handleResize = (): void => {
    this.measureLayout();
  };

  registerSection(id: SceneId, el: HTMLElement | null): void {
    if (el) {
      this.sections.set(id, el);
      this.resizeObserver?.observe(el);
      this.measureLayout();
    } else {
      const old = this.sections.get(id);
      if (old) this.resizeObserver?.unobserve(old);
      this.sections.delete(id);
    }
  }

  measureLayout(): void {
    if (typeof window === 'undefined') return;
    const scrollY = this.lenis ? this.lenis.scroll : window.scrollY;
    for (const s of SCENES) {
      const el = this.sections.get(s.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      this.layout.set(s.id, {
        top: rect.top + scrollY,
        height: el.offsetHeight || rect.height,
      });
    }
  }

  startScroll(): void {
    this.measureLayout();
    this.lenis?.start();
  }

  pauseScroll(): void {
    this.lenis?.stop();
  }

  resumeScroll(): void {
    this.measureLayout();
    this.lenis?.start();
  }

  emitIntro(): void {
    if (this.introFired) return;
    this.introFired = true;
    for (const fn of this.introSubscribers) fn();
  }

  onIntro(fn: IntroSubscriber): () => void {
    if (this.introFired) fn();
    this.introSubscribers.add(fn);
    return () => {
      this.introSubscribers.delete(fn);
    };
  }

  subscribe(fn: TickSubscriber): () => void {
    this.subscribers.add(fn);
    fn(this.state);
    return () => {
      this.subscribers.delete(fn);
    };
  }

  scrollToScene(id: SceneId): void {
    this.measureLayout();
    const box = this.layout.get(id);
    if (!box) return;
    const vh = window.innerHeight;
    const target = id === 'hero' ? 0 : box.top + Math.min(box.height - vh, vh * 0.12);
    if (this.lenis) {
      this.lenis.scrollTo(target, { duration: 2.2, easing: easeOutQuart });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }

  scrollToTop(): void {
    if (this.lenis) {
      this.lenis.scrollTo(0, { duration: 2.2, easing: easeOutQuart });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private tick(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const y = this.lenis ? this.lenis.scroll : window.scrollY;
    const docH = document.documentElement.scrollHeight;
    const maxY = Math.max(1, docH - vh);

    const lead = 0.78 * vh;
    const span = 0.62 * vh;

    let activeIndex = 0;
    for (let i = 0; i < SCENES.length; i++) {
      const def = SCENES[i];
      const box = this.layout.get(def.id) ?? { top: 0, height: vh * 2.3 };
      const top = box.top;
      const h = Math.max(vh + 1, box.height);

      const enter = clamp((y - (top - vh)) / vh);
      const p = clamp((y - top) / (h - vh));
      const exit = clamp((y - (top + h - vh)) / vh);
      const vis = clamp(Math.min(enter * 1.6, 1 - exit * 2.2));

      this.state.scenes[def.id] = { id: def.id, top, height: h, enter, p, exit, vis };

      if (y >= top - lead) {
        activeIndex = i;
      }
    }

    const currDef = SCENES[activeIndex];
    const currMetrics = this.state.scenes[currDef.id];
    const currentFrame = currDef.from + (currDef.to - currDef.from) * currMetrics.p;

    let bladeActive = false;
    let bladeT = 0;
    let outIdx = currDef.shotIndex;
    let outFrame = currentFrame;
    let inIdx = currDef.shotIndex;
    let inFrame = currentFrame;
    const skew = 0.2 * vh;
    let e = -skew;

    if (activeIndex > 0) {
      const prevDef = SCENES[activeIndex - 1];
      const rawT = clamp((y - (currMetrics.top - lead)) / span);
      if (rawT > 0 && rawT < 1) {
        bladeActive = true;
        bladeT = easeInOutSine(rawT);
        outIdx = prevDef.shotIndex;
        outFrame = prevDef.to;
        inIdx = currDef.shotIndex;
        inFrame = currDef.from;
        e = -skew + (vw + 2 * skew) * bladeT;
      }
    }

    this.state.y = y;
    this.state.maxY = maxY;
    this.state.scrollProgress = clamp(y / maxY);
    this.state.vw = vw;
    this.state.vh = vh;
    this.state.activeIndex = activeIndex;
    this.state.activeId = currDef.id;
    this.state.currentShotIndex = currDef.shotIndex;
    this.state.currentFrame = currentFrame;
    this.state.x = currDef.x;
    this.state.k = currDef.k;
    this.state.loadedCount = frameStore.loadedCount;
    this.state.blade = {
      active: bladeActive,
      t: bladeT,
      enteringContact: currDef.id === 'contact',
      outShotIndex: outIdx,
      outFrame,
      inShotIndex: inIdx,
      inFrame,
      skew,
      e,
    };

    for (const fn of this.subscribers) {
      try {
        fn(this.state);
      } catch (err) {
        console.error('Director subscriber error:', err);
      }
    }
  }
}

export const director = new Director();

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Brain,
  BriefcaseBusiness,
  Cloud,
  Database,
  Download,
  Eye,
  Film,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageSquareMore,
  Network,
  Play,
  Radio,
  ScanEye,
  Send,
  Server,
  Sparkles,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';

import Twin from '@/components/twin';
import {
  BENTO_PILLARS,
  CERTIFICATIONS,
  EXPERIENCE,
  NAV_LINKS,
  ORBIT_CHIPS,
  PERSONAL,
  PROJECTS,
  ROLE_PILLARS,
  SKILL_GROUPS,
  STATS,
  TWIN_QUESTION_CHIPS,
} from '@/lib/constants';

// ----------------------------------------------------------------------------
// Icon registry — keeps strings in constants and resolves to actual components
// ----------------------------------------------------------------------------
const ICONS: Record<string, LucideIcon> = {
  Brain,
  Database,
  Workflow,
  Network,
  Server,
  ScanEye,
  Eye,
  Zap,
  Cloud,
  Layers,
  Globe,
};

const SCROLL_SCENES = [
  { id: 'home', label: 'Start', accent: '#d94a5e', glow: '#e8a87c' },
  { id: 'about', label: 'About', accent: '#e8a87c', glow: '#d94a5e' },
  { id: 'strengths', label: 'Signal', accent: '#7aa896', glow: '#e8a87c' },
  { id: 'projects', label: 'Work', accent: '#c084fc', glow: '#d94a5e' },
  { id: 'experience', label: 'Experience', accent: '#38bdf8', glow: '#7aa896' },
  { id: 'skills', label: 'Stack', accent: '#facc15', glow: '#38bdf8' },
  { id: 'twin', label: 'Impact', accent: '#fb7185', glow: '#c084fc' },
  { id: 'contact', label: 'Contact', accent: '#34d399', glow: '#e8a87c' },
] as const;

function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? Sparkles;
  return <Cmp className={className} />;
}

// brand icons (lucide v1 doesn't ship Github/Linkedin)
function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12 .5C5.73.5.66 5.57.66 11.84c0 5.02 3.25 9.27 7.77 10.77.57.1.78-.25.78-.55v-2.15c-3.16.69-3.83-1.34-3.83-1.34-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.14.08 1.74 1.17 1.74 1.17 1.02 1.74 2.67 1.24 3.32.94.1-.74.4-1.24.72-1.53-2.52-.29-5.17-1.26-5.17-5.61 0-1.24.44-2.25 1.17-3.05-.12-.29-.51-1.45.11-3.02 0 0 .95-.3 3.12 1.16.91-.25 1.88-.38 2.85-.39.97 0 1.94.14 2.85.39 2.17-1.46 3.12-1.16 3.12-1.16.62 1.57.23 2.73.11 3.02.73.8 1.17 1.81 1.17 3.05 0 4.36-2.66 5.31-5.2 5.6.41.36.77 1.06.77 2.14v3.18c0 .31.21.66.79.55 4.51-1.5 7.76-5.75 7.76-10.77C23.34 5.57 18.27.5 12 .5Z" />
    </svg>
  );
}
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

// ----------------------------------------------------------------------------
// Scroll reveal hook
// ----------------------------------------------------------------------------
function useReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('.reveal');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -60px 0px' },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

// ----------------------------------------------------------------------------
// 3D Tilt photo card — mouse parallax
// ----------------------------------------------------------------------------
function PhotoCard3D() {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const ry = (x - 0.5) * 18; // rotate Y
    const rx = (0.5 - y) * 14; // rotate X
    setTilt({ rx, ry, gx: x * 100, gy: y * 100 });
  };

  const reset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="relative mx-auto h-[460px] w-[360px] sm:h-[520px] sm:w-[400px] lg:h-[560px] lg:w-[440px]"
      style={{ perspective: '1400px' }}
      data-testid="hero-photo-card"
    >
      {/* concentric glow rings behind */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="absolute h-[110%] w-[110%] rounded-full bg-[radial-gradient(circle_at_center,rgba(217,74,94,0.32),transparent_55%)] blur-2xl animate-pulse-ring" />
        <div className="absolute h-[88%] w-[88%] rounded-full border border-[rgba(217,74,94,0.18)] animate-spin-slow" />
        <div
          className="absolute h-[72%] w-[72%] rounded-full border border-dashed border-[rgba(232,168,124,0.18)] animate-spin-slow"
          style={{ animationDirection: 'reverse', animationDuration: '60s' }}
        />
      </div>

      {/* the actual tilting card */}
      <div
        className="relative h-full w-full overflow-hidden rounded-[2rem] border border-line-strong glass-strong noise transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* dynamic spotlight following cursor */}
        <div
          className="pointer-events-none absolute inset-0 z-10 opacity-70 transition-opacity"
          style={{
            background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(232,168,124,0.18), transparent 55%)`,
          }}
        />

        {/* corner labels */}
        <div className="absolute left-5 top-5 z-20 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--crimson)] animate-pulse" />
          Live · Sialkot
        </div>
        <div className="absolute right-5 top-5 z-20 font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
          AS · 2026
        </div>

        <div className="absolute left-5 bottom-5 z-20 font-mono text-[11px] uppercase tracking-[0.22em] text-bone-dim">
          <span className="text-crimson">↳</span> LLM · Agents · RAG
        </div>
        <div className="absolute right-5 bottom-5 z-20 font-mono text-[11px] uppercase tracking-[0.22em] text-bone-dim">
          v.026
        </div>

        {/* photo */}
        <div
          className="absolute inset-0 flex items-end justify-center"
          style={{ transform: 'translateZ(40px)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/profile.png"
            alt="Muhammad Rana Areeb Sajid"
            className="h-full w-auto max-w-none object-contain drop-shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
          />
        </div>

        {/* base gradient floor */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--ink-0)] to-transparent" />

        {/* faint grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(244,238,228,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(244,238,228,0.6) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage:
              'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>

      {/* floating tech orbit chips */}
      <div className="pointer-events-none absolute inset-0">
        {ORBIT_CHIPS.map((label, i) => {
          const angle = (i / ORBIT_CHIPS.length) * Math.PI * 2;
          const radius = 240;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius * 0.65;
          const delay = (i * 0.4).toFixed(1);
          return (
            <span
              key={label}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap rounded-full border border-line-strong glass px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-bone-dim animate-float-medium"
              style={{
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                animationDelay: `${delay}s`,
              }}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function HeroVideoStage() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" data-testid="hero-video-stage">
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle_at_center,rgba(217,74,94,0.28),transparent_62%)] blur-3xl" />
      <div className="pointer-events-none absolute -right-8 top-14 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(232,168,124,0.2),transparent_64%)] blur-2xl" />

      <div className="cinema-stage noise relative min-h-[520px] overflow-hidden rounded-[2rem] border border-line-strong bg-[var(--ink-1)] shadow-[0_34px_120px_rgba(0,0,0,0.62)] sm:min-h-[600px]">
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-90 saturate-[1.08]"
          src="/media/areeb-3d-portfolio.mp4"
          poster="/profile.png"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label="Cinematic portfolio reel"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,10,0.86),rgba(7,6,10,0.18)_45%,rgba(7,6,10,0.72)),linear-gradient(180deg,rgba(7,6,10,0.08),rgba(7,6,10,0.9))]" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/72 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />

        <div className="relative z-10 flex min-h-[520px] flex-col justify-between p-5 sm:min-h-[600px] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-black/48 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-bone-dim backdrop-blur">
              <Film className="h-3.5 w-3.5 text-amber" />
              Portfolio Reel
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(122,168,150,0.35)] bg-[rgba(122,168,150,0.09)] px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-bone-dim">
              <Radio className="h-3.5 w-3.5 text-sage" />
              Live Signal
            </span>
          </div>

          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-bone px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-[var(--ink-0)]">
              <Play className="h-3.5 w-3.5 fill-current" />
              AI Systems in Motion
            </div>

            <div className="max-w-[420px] space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-amber">
                RAG · Agents · Deployment
              </p>
              <h2 className="font-display text-4xl font-medium leading-[0.98] text-bone sm:text-5xl">
                Cinematic proof, grounded in shipped systems.
              </h2>
              <p className="text-[14px] leading-7 text-bone-dim">
                A portfolio reel for production AI: retrieval quality, agent orchestration,
                FastAPI services, and AWS deployment in one scrollable story.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {ORBIT_CHIPS.slice(0, 4).map((label) => (
                <span
                  key={label}
                  className="rounded-2xl border border-line bg-black/42 px-3 py-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-bone-dim backdrop-blur"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Bento tile
// ----------------------------------------------------------------------------
function BentoTile({
  pillar,
  className,
}: {
  pillar: (typeof BENTO_PILLARS)[number];
  className?: string;
}) {
  return (
    <article
      className={`card noise group relative flex flex-col justify-between p-7 ${className ?? ''}`}
      data-testid={`bento-${pillar.id}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-[var(--ink-2)] text-amber transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-110">
          <Icon name={pillar.icon} className="h-6 w-6" />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-mute-deep">
          {pillar.glyph}
        </span>
      </div>

      <div className="mt-8 space-y-3">
        <h3 className="font-display text-2xl font-medium leading-[1.05] text-bone lg:text-[28px]">
          {pillar.title}
        </h3>
        <p className="max-w-md text-[14.5px] leading-7 text-bone-dim">{pillar.caption}</p>
      </div>

      <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
        <span className="h-1 w-6 bg-[var(--crimson)] opacity-70" />
        {pillar.meta}
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// Project card with 3D hover
// ----------------------------------------------------------------------------
function ProjectCard({ project, index }: { project: (typeof PROJECTS)[number]; index: number }) {
  const accentColor =
    project.accent === 'amber'
      ? 'var(--amber)'
      : project.accent === 'sage'
        ? 'var(--sage)'
        : 'var(--crimson)';

  return (
    <article
      tabIndex={0}
      className="card noise group relative flex h-full flex-col p-7 reveal"
      style={{ transitionDelay: `${index * 60}ms` }}
      data-testid={`project-${project.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.24em]"
            style={{ color: accentColor }}
          >
            ◇ {project.category}
          </span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-mute-deep">
          {String(index + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
        </span>
      </div>

      <h3 className="font-display mt-6 text-2xl font-medium leading-tight text-bone lg:text-[26px]">
        {project.name}
      </h3>
      <p className="mt-2 font-serif-italic text-[15px] leading-7 text-bone-dim">{project.tagline}</p>

      <p className="mt-5 text-[14px] leading-7 text-mute">{project.description}</p>

      {project.outcome ? (
        <div
          className="mt-5 rounded-2xl border p-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-mute-deep">
            Outcome
          </p>
          <p className="mt-2 text-[13.5px] leading-6 text-bone-dim">{project.outcome}</p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {project.stack.map((s) => (
          <span key={s} className="tag" style={{ borderColor: 'rgba(244,238,228,0.1)' }}>
            {s}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between pt-6">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute-deep">
          {project.href ? 'Open repository' : 'Internal · Private'}
        </span>
        {project.href ? (
          <a
            href={project.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-bone-dim transition-all duration-300 hover:border-[rgba(232,168,124,0.5)] hover:bg-[rgba(232,168,124,0.06)] hover:text-bone group-hover:rotate-[-12deg]"
            aria-label={`Open ${project.name}`}
            data-testid={`project-link-${project.id}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : (
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-mute-deep">
            <Sparkles className="h-4 w-4" />
          </span>
        )}
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// Section heading
// ----------------------------------------------------------------------------
function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div
      className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''} reveal`}
    >
      <p className="font-mono text-[11.5px] uppercase tracking-[0.32em] text-crimson">
        {eyebrow}
      </p>
      <h2 className="font-display mt-4 text-4xl font-medium leading-[1.05] text-bone sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 text-[15px] leading-8 text-bone-dim sm:text-base">{description}</p>
      ) : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// MAIN PAGE
// ----------------------------------------------------------------------------
export default function Home() {
  const [isTwinOpen, setIsTwinOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [localTime, setLocalTime] = useState('');
  const [activeScene, setActiveScene] = useState<(typeof SCROLL_SCENES)[number]['id']>('home');
  const featuredProjects = useMemo(() => PROJECTS.filter((p) => p.featured), []);
  const activeSceneIndex = SCROLL_SCENES.findIndex((scene) => scene.id === activeScene);
  const nextScene = SCROLL_SCENES[Math.min(activeSceneIndex + 1, SCROLL_SCENES.length - 1)];

  useReveal();

  const scrollToScene = async (sceneId: string) => {
    const target = document.getElementById(sceneId);
    if (!target) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }

    const [{ default: gsap }, { ScrollToPlugin }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollToPlugin'),
    ]);

    gsap.registerPlugin(ScrollToPlugin);
    gsap.to(window, {
      duration: 1,
      ease: 'power3.inOut',
      scrollTo: { y: target, offsetY: 74 },
    });
  };

  useEffect(() => {
    document.body.style.overflow = isTwinOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isTwinOpen]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      setScrollProgress(scrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      setLocalTime(
        new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date()),
      );
    };

    updateTime();
    const timer = window.setInterval(updateTime, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const nodes = SCROLL_SCENES.map((scene) => document.getElementById(scene.id)).filter(
      (node): node is HTMLElement => Boolean(node),
    );

    if (!nodes.length || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActiveScene(visible.target.id as (typeof SCROLL_SCENES)[number]['id']);
        }
      },
      {
        threshold: [0.35, 0.5, 0.7],
        rootMargin: '-18% 0px -42% 0px',
      },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const applyTheme = (sceneId: (typeof SCROLL_SCENES)[number]['id']) => {
      const scene = SCROLL_SCENES.find((item) => item.id === sceneId);
      if (!scene) {
        return;
      }

      setActiveScene(scene.id);
      document.documentElement.style.setProperty('--scene-accent', scene.accent);
      document.documentElement.style.setProperty('--scene-glow', scene.glow);
    };

    const initGsapScenes = async () => {
      const [{ default: gsap }, { ScrollTrigger }, { ScrollToPlugin }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/ScrollToPlugin'),
      ]);

      if (cancelled) {
        return;
      }

      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

      const root = document.documentElement;
      root.classList.add('gsap-scenes-ready');
      applyTheme('home');

      const context = gsap.context(() => {
        const sections = gsap.utils.toArray<HTMLElement>('.cinematic-section');

        sections.forEach((section) => {
          const sceneId = section.id as (typeof SCROLL_SCENES)[number]['id'];
          const animatedItems = section.querySelectorAll(
            '.reveal, .card, .tag, h1, h2, h3, p, video',
          );

          gsap.fromTo(
            section,
            { autoAlpha: 0.72, scale: 0.965 },
            {
              autoAlpha: 1,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top 72%',
                end: 'center center',
                scrub: 0.6,
              },
            },
          );

          gsap.fromTo(
            animatedItems,
            { y: 34, autoAlpha: 0.35, filter: 'blur(8px)' },
            {
              y: 0,
              autoAlpha: 1,
              filter: 'blur(0px)',
              duration: 0.9,
              stagger: 0.025,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 68%',
                toggleActions: 'play none none reverse',
              },
            },
          );

          ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => applyTheme(sceneId),
            onEnterBack: () => applyTheme(sceneId),
          });
        });

        ScrollTrigger.create({
          start: 0,
          end: 'max',
          snap: {
            snapTo: (progress) => {
              const maxScroll = Math.max(
                1,
                document.documentElement.scrollHeight - window.innerHeight,
              );
              const points = sections.map((section) => section.offsetTop / maxScroll);
              return gsap.utils.snap(points, progress);
            },
            duration: { min: 0.25, max: 0.85 },
            delay: 0.04,
            ease: 'power2.inOut',
          },
        });
      });

      ScrollTrigger.refresh();

      cleanup = () => {
        context.revert();
        root.classList.remove('gsap-scenes-ready');
      };
    };

    void initGsapScenes();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <>
      {/* progress bar */}
      <div
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left"
        style={{
          transform: `scaleX(${scrollProgress})`,
          background: 'linear-gradient(90deg, var(--oxblood), var(--crimson), var(--amber))',
          transition: 'transform 80ms linear',
        }}
        data-testid="scroll-progress"
      />

      <nav
        aria-label="Cinematic section navigation"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {SCROLL_SCENES.map((scene, index) => {
          const isActive = scene.id === activeScene;

          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => scrollToScene(scene.id)}
              className={`group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] transition ${
                isActive ? 'text-bone' : 'text-mute-deep hover:text-bone-dim'
              }`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className={`hidden transition group-hover:inline ${isActive ? 'inline' : ''}`}>
                {scene.label}
              </span>
              <span
                className={`h-px transition-all ${
                  isActive
                    ? 'w-10 bg-[var(--scene-accent)]'
                    : 'w-5 bg-[rgba(244,238,228,0.22)] group-hover:w-8'
                }`}
              />
              <span>{String(index + 1).padStart(2, '0')}</span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => scrollToScene(activeScene === 'contact' ? 'home' : nextScene.id)}
        className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-line-strong bg-[rgba(7,6,10,0.72)] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.24em] text-bone-dim backdrop-blur-xl transition hover:border-[rgba(232,168,124,0.45)] hover:text-bone md:inline-flex"
        data-testid="scene-continue"
      >
        <span>{activeScene === 'contact' ? 'Back to start' : 'Continue'}</span>
        <span className="h-px w-8 bg-[var(--scene-accent)]" />
        <span>{activeScene === 'contact' ? 'Start' : nextScene.label}</span>
      </button>

      <main className="relative z-[2] text-bone">
        {/* ============================== HEADER ============================== */}
        <header className="sticky top-0 z-40 border-b border-line bg-[rgba(7,6,10,0.72)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
            <a
              href="#"
              className="group flex items-center gap-3"
              data-testid="nav-logo"
            >
              <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-line-strong bg-[var(--ink-2)] font-display text-[15px] font-semibold text-bone">
                A
                <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(217,74,94,0.4),transparent_60%)] opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-bone-dim">
                Areeb · Sajid
              </span>
            </a>

            <nav className="hidden items-center gap-8 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-bone-dim transition-colors hover:text-crimson"
                  data-testid={`nav-link-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setIsTwinOpen(true)}
              className="btn-primary !py-2.5 !px-4 text-[12.5px]"
              data-testid="nav-twin-button"
            >
              <Bot className="h-4 w-4" />
              Talk to my Twin
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* ============================== CINEMATIC INTRO ============================== */}
        <section
          id="home"
          data-scene
          className="cinematic-section relative mx-auto grid min-h-[calc(100vh-74px)] w-full max-w-7xl content-between overflow-hidden px-5 pb-10 pt-8 sm:px-8 lg:pb-14"
        >
          <div className="pointer-events-none absolute inset-x-5 top-24 h-px bg-gradient-to-r from-transparent via-[rgba(244,238,228,0.16)] to-transparent sm:inset-x-8" />

          <div className="grid gap-8 lg:grid-cols-[1fr_minmax(340px,520px)] lg:items-start">
            <div className="relative z-10 flex min-h-[36rem] flex-col justify-between">
              <div className="flex items-start justify-between gap-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-mute">
                  Portfolio 2026
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-mute lg:hidden">
                  PKT - {localTime || '--:--'}
                </p>
              </div>

              <div>
                <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.34em] text-amber">
                  {PERSONAL.title}
                </p>
                <h1 className="font-display max-w-[760px] text-[19vw] font-medium leading-[0.78] tracking-[-0.07em] text-bone sm:text-[8.8rem] lg:text-[10.4rem] xl:text-[11.6rem]">
                  Areeb
                  <span className="block pl-[0.18em] font-serif-italic text-gradient-warm">
                    Sajid
                  </span>
                </h1>
                <div className="mt-8 grid max-w-2xl gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
                  <p className="text-[15.5px] leading-8 text-bone-dim">
                    Production RAG, agentic workflows, FastAPI services, and cinematic
                    interfaces for AI systems that need to feel sharp and run reliably.
                  </p>
                  <a href="#projects" className="btn-primary w-fit">
                    View Work
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {STATS.map((stat) => (
                  <div key={stat.label} className="border-l border-line-strong pl-4">
                    <p className="font-display text-3xl font-medium text-bone">{stat.value}</p>
                    <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 lg:pt-8">
              <HeroVideoStage />
            </div>
          </div>

          <div className="mt-10 grid gap-4 border-t border-line pt-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div className="flex items-center gap-3">
              <a href={PERSONAL.github} target="_blank" rel="noreferrer" className="tag">
                <GithubIcon className="h-3.5 w-3.5" />
                GitHub
              </a>
              <a href={PERSONAL.linkedin} target="_blank" rel="noreferrer" className="tag">
                <LinkedinIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>

            <a
              href="#strengths"
              className="justify-self-start font-mono text-[11px] uppercase tracking-[0.28em] text-mute transition hover:text-amber sm:justify-self-center"
            >
              Scroll down
            </a>

            <div className="justify-self-start text-left sm:justify-self-end sm:text-right">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
                Available for remote roles
              </p>
              <p className="mt-1 text-sm text-bone-dim">{PERSONAL.locationTag}</p>
            </div>
          </div>
        </section>

        <div className="border-y border-line bg-[rgba(12,10,16,0.64)] py-4">
          <div className="marquee-track flex w-max gap-8 font-mono text-[12px] uppercase tracking-[0.28em] text-bone-dim">
            {[...ROLE_PILLARS, ...ORBIT_CHIPS, ...ROLE_PILLARS, ...ORBIT_CHIPS].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-8">
                {item}
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--crimson)]" />
              </span>
            ))}
          </div>
        </div>

        {/* ============================== HERO ============================== */}
        <section
          id="about"
          data-scene
          className="cinematic-section relative mx-auto w-full max-w-7xl px-5 pb-24 pt-14 sm:px-8 sm:pt-20 lg:pb-28"
        >
          {/* status row */}
          <div className="flex items-center justify-between gap-4 reveal">
            <div className="inline-flex items-center gap-3 rounded-full border border-line-strong glass px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--crimson)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--crimson)]" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-bone-dim">
                Open to remote roles · Jan 2026
              </span>
            </div>

            <span className="hidden font-mono text-[11px] uppercase tracking-[0.24em] text-mute-deep sm:block">
              <span className="text-crimson">●</span> Portfolio · v.026
            </span>
          </div>

          <div className="mt-12 grid items-start gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            {/* LEFT — headline */}
            <div>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.32em] text-amber reveal">
                {PERSONAL.title}
              </p>

              <h1 className="font-display mt-6 text-[44px] font-medium leading-[1.0] tracking-tight text-bone sm:text-[58px] lg:text-[60px] xl:text-[64px] max-w-[640px] reveal">
                Agentic{' '}
                <span className="font-serif-italic text-gradient-warm">
                  AI systems
                </span>
                ,<br />
                shipped to{' '}
                <span className="relative whitespace-nowrap">
                  <span className="text-gradient-blood">production</span>
                  <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded shimmer-line" />
                </span>
                .
              </h1>

              <p className="mt-7 max-w-xl text-[16px] leading-8 text-bone-dim reveal">
                I&apos;m{' '}
                <span className="text-bone font-medium">Muhammad Rana Areeb Sajid</span> — an LLM
                Engineer building production RAG pipelines, multi-agent orchestration with
                LangGraph &amp; CrewAI, and FastAPI services that hold up under real-world traffic,
                latency budgets, and cost ceilings.
              </p>

              {/* pillars */}
              <div className="mt-7 flex flex-wrap gap-2 reveal">
                {ROLE_PILLARS.map((p) => (
                  <span key={p} className="tag">
                    {p}
                  </span>
                ))}
              </div>

              {/* CTAs */}
              <div className="mt-9 flex flex-wrap items-center gap-3 reveal">
                <a
                  href={PERSONAL.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  data-testid="cta-resume"
                >
                  <Download className="h-4 w-4" />
                  Resume
                </a>
                <a
                  href={PERSONAL.github}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  data-testid="cta-github"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={PERSONAL.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  data-testid="cta-linkedin"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  LinkedIn
                </a>
                <button
                  type="button"
                  onClick={() => setIsTwinOpen(true)}
                  className="btn-ghost"
                  data-testid="cta-twin"
                >
                  <Bot className="h-4 w-4" />
                  Digital Twin
                </button>
              </div>

              {/* stats row */}
              <div className="mt-12 grid grid-cols-3 gap-4 reveal">
                {STATS.map((s) => (
                  <div
                    key={s.label}
                    className="border-l border-line-strong pl-4"
                  >
                    <p className="font-display text-3xl font-medium text-bone">{s.value}</p>
                    <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — 3D photo card */}
            <div className="flex justify-center lg:justify-end reveal">
              <PhotoCard3D />
            </div>
          </div>

          {/* contact / location strip */}
          <div className="mt-16 grid gap-3 reveal sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-line glass px-4 py-3.5">
              <MapPin className="h-4 w-4 text-crimson" />
              <span className="text-[13px] text-bone-dim">{PERSONAL.location}</span>
              <span className="ml-auto font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute-deep">
                Remote · Global
              </span>
            </div>
            <a
              href={`mailto:${PERSONAL.email}`}
              className="flex items-center gap-3 rounded-2xl border border-line glass px-4 py-3.5 transition-colors hover:border-[rgba(232,168,124,0.4)]"
              data-testid="contact-email-hero"
            >
              <Mail className="h-4 w-4 text-amber" />
              <span className="text-[13px] text-bone-dim">{PERSONAL.email}</span>
              <ArrowUpRight className="ml-auto h-4 w-4 text-mute" />
            </a>
            <a
              href={PERSONAL.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-line glass px-4 py-3.5 transition-colors hover:border-[rgba(232,168,124,0.4)]"
            >
              <GithubIcon className="h-4 w-4 text-bone-dim" />
              <span className="text-[13px] text-bone-dim">github.com/Areeb412</span>
              <ArrowUpRight className="ml-auto h-4 w-4 text-mute" />
            </a>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== STRENGTHS BENTO ============================== */}
        <section
          id="strengths"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Core Strengths · 06 disciplines"
              title={
                <>
                  The stack I&apos;m{' '}
                  <span className="font-serif-italic text-amber">obsessive</span> about.
                </>
              }
              description="A focused toolkit honed on real production work — not a laundry list. These six pillars are where I move fastest and ship deepest."
            />
            <p className="reveal max-w-sm text-[14px] leading-7 text-mute">
              Hover any tile to feel the depth. Every pillar maps to shipped systems behind it.
            </p>
          </div>

          {/* asymmetric bento grid (6 tiles) */}
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
            {/* Tile 1 — RAG (wide, spans 2 cols on lg) */}
            <div className="reveal lg:col-span-2 lg:row-span-1">
              <BentoTile pillar={BENTO_PILLARS[0]} className="h-full min-h-[260px]" />
            </div>
            {/* Tile 2 */}
            <div className="reveal" style={{ transitionDelay: '80ms' }}>
              <BentoTile pillar={BENTO_PILLARS[1]} className="h-full min-h-[260px]" />
            </div>
            {/* Tile 3 */}
            <div className="reveal" style={{ transitionDelay: '160ms' }}>
              <BentoTile pillar={BENTO_PILLARS[2]} className="h-full min-h-[260px]" />
            </div>
            {/* Tile 4 */}
            <div className="reveal" style={{ transitionDelay: '240ms' }}>
              <BentoTile pillar={BENTO_PILLARS[3]} className="h-full min-h-[260px]" />
            </div>
            {/* Tile 5 */}
            <div className="reveal" style={{ transitionDelay: '320ms' }}>
              <BentoTile pillar={BENTO_PILLARS[4]} className="h-full min-h-[260px]" />
            </div>
            {/* Tile 6 — wide */}
            <div className="reveal lg:col-span-2" style={{ transitionDelay: '400ms' }}>
              <BentoTile pillar={BENTO_PILLARS[5]} className="h-full min-h-[260px]" />
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== FEATURED PROJECTS ============================== */}
        <section
          id="projects"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={`Featured Work · ${String(featuredProjects.length).padStart(2, '0')} systems`}
              title={
                <>
                  Production AI{' '}
                  <span className="font-serif-italic text-crimson">with receipts</span>.
                </>
              }
              description="From multi-agent research stacks to medical RAG and document AI — these are the systems where my architecture choices show up under real load."
            />
            <a
              href={PERSONAL.github}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost reveal hidden lg:inline-flex"
              data-testid="cta-all-projects"
            >
              All repositories
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== EXPERIENCE TIMELINE ============================== */}
        <section
          id="experience"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
        >
          <SectionHeading
            eyebrow="Experience · 2022 → Present"
            title={
              <>
                A path through AI deployment,{' '}
                <span className="font-serif-italic text-amber">manufacturing</span>, and
                systems ownership.
              </>
            }
            description="The combination matters. Real factory floors taught me what production reliability costs — that bias now drives every architecture decision."
          />

          <div className="mt-16 relative">
            {/* vertical spine */}
            <div className="absolute left-3 top-0 bottom-0 hidden w-px bg-gradient-to-b from-[var(--crimson)] via-[var(--amber)] to-transparent md:block" />

            <div className="space-y-10">
              {EXPERIENCE.map((item, idx) => (
                <article
                  key={`${item.company}-${item.role}`}
                  className="reveal relative grid gap-5 md:grid-cols-[180px_1fr] md:pl-12"
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  data-testid={`experience-${idx}`}
                >
                  {/* dot */}
                  <span className="absolute left-0 top-2 hidden h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-[var(--ink-1)] md:flex">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        item.current ? 'bg-[var(--crimson)] animate-pulse' : 'bg-[var(--amber)]'
                      }`}
                    />
                  </span>

                  <div>
                    <p className="font-mono text-[11.5px] uppercase tracking-[0.24em] text-amber">
                      {item.period}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-2 text-[13px] text-mute">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </p>
                    {item.current ? (
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[rgba(217,74,94,0.4)] bg-[rgba(217,74,94,0.08)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-crimson">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--crimson)]" /> Current
                      </span>
                    ) : null}
                  </div>

                  <div className="card noise p-7">
                    <div className="flex items-center gap-3">
                      <BriefcaseBusiness className="h-5 w-5 text-crimson" />
                      <h3 className="font-display text-2xl font-medium text-bone">{item.role}</h3>
                    </div>
                    <p className="mt-1 text-[14px] text-bone-dim">{item.company}</p>

                    <ul className="mt-5 space-y-3 text-[14px] leading-7 text-bone-dim">
                      {item.bullets.map((b) => (
                        <li key={b} className="flex gap-3">
                          <span className="mt-2 h-1 w-3 shrink-0 rounded-full bg-[var(--amber)]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* certifications */}
          <div className="mt-16 reveal">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-crimson">
              Certifications · 06 tracks
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {CERTIFICATIONS.map((c, i) => (
                <div
                  key={c}
                  className="flex items-start gap-3 rounded-2xl border border-line glass px-4 py-3.5"
                >
                  <span className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-mute-deep">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13.5px] leading-6 text-bone-dim">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== SKILLS ============================== */}
        <section
          id="skills"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
        >
          <SectionHeading
            eyebrow="Technical Skills · 07 surfaces"
            title={
              <>
                The toolkit, by{' '}
                <span className="font-serif-italic text-amber">discipline</span>.
              </>
            }
            description="Grouped the way it actually maps in my head — from the modeling layer down to the deploy pipeline."
          />

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SKILL_GROUPS.map((group, idx) => (
              <div
                key={group.category}
                className="card noise p-6 reveal"
                style={{ transitionDelay: `${idx * 60}ms` }}
                data-testid={`skill-group-${group.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong bg-[var(--ink-2)] text-amber">
                    <Icon name={group.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-medium text-bone">{group.category}</h3>
                </div>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {group.items.map((s) => (
                    <span key={s} className="tag !text-[10.5px]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== DIGITAL TWIN CALLOUT ============================== */}
        <section
          id="twin"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
        >
          <div className="card noise relative overflow-hidden p-8 sm:p-12 lg:p-16 reveal">
            {/* ambient glow */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(217,74,94,0.25),transparent_60%)] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -left-32 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(232,168,124,0.18),transparent_60%)] blur-3xl" />

            <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="font-mono text-[11.5px] uppercase tracking-[0.32em] text-crimson">
                  Digital Twin · Live
                </p>
                <h2 className="font-display mt-5 text-4xl font-medium leading-[1.05] text-bone sm:text-5xl lg:text-[58px]">
                  Don&apos;t just read about me.{' '}
                  <span className="font-serif-italic text-gradient-warm">Ask</span> me.
                </h2>
                <p className="mt-5 max-w-xl text-[15.5px] leading-8 text-bone-dim">
                  My AI Digital Twin is grounded in this portfolio — projects, architecture
                  decisions, fit signals, availability. Ask it anything a recruiter or hiring
                  manager actually wants to know.
                </p>

                <div className="mt-7 flex flex-wrap gap-2">
                  {TWIN_QUESTION_CHIPS.slice(0, 4).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setIsTwinOpen(true)}
                      className="tag !normal-case !tracking-normal !text-[12px] hover:!text-bone"
                      data-testid={`twin-chip-${q.slice(0, 20)}`}
                    >
                      <MessageSquareMore className="h-3.5 w-3.5" />
                      {q}
                    </button>
                  ))}
                </div>

                <div className="mt-9 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setIsTwinOpen(true)}
                    className="btn-primary"
                    data-testid="twin-launch"
                  >
                    <Bot className="h-4 w-4" />
                    Launch Twin chat
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a href={PERSONAL.resume} target="_blank" rel="noreferrer" className="btn-ghost">
                    <Download className="h-4 w-4" />
                    Or take the resume
                  </a>
                </div>
              </div>

              {/* twin mock card */}
              <div className="relative">
                <div className="absolute inset-0 -m-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_50%,rgba(217,74,94,0.18),transparent_60%)] blur-2xl animate-pulse-ring" />
                <div className="relative overflow-hidden rounded-[2rem] border border-line-strong glass-strong p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--oxblood),#2a0a10)] text-bone">
                        <Bot className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                          Twin · Online
                        </p>
                        <p className="font-display text-[15px] text-bone">Areeb&apos;s AI Twin</p>
                      </div>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-[var(--sage)] animate-pulse" />
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md bg-[linear-gradient(135deg,var(--oxblood),#3a0d16)] p-3.5 text-[13px] leading-6 text-bone shadow-lg">
                      What kind of RAG systems have you built?
                    </div>
                    <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-[var(--ink-2)] p-3.5 text-[13px] leading-6 text-bone-dim">
                      I&apos;ve shipped grounded RAG with Pinecone &amp; LangChain — medical Q&amp;A on
                      AWS with safety filters, plus hybrid retrieval for production assistants.
                      Want the architecture sketch?
                      <span className="ml-1 inline-block w-2 align-middle text-amber animate-caret">
                        ▍
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2 rounded-full border border-line bg-[var(--ink-1)] px-4 py-2.5">
                    <input
                      readOnly
                      placeholder="Ask the twin a question..."
                      className="flex-1 bg-transparent text-[13px] text-bone-dim placeholder:text-mute-deep outline-none"
                      onFocus={() => setIsTwinOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={() => setIsTwinOpen(true)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--crimson)] text-white transition-transform hover:scale-105"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rule" />
        </div>

        {/* ============================== CONTACT ============================== */}
        <section
          id="contact"
          data-scene
          className="cinematic-section mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
            <div className="reveal">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.32em] text-crimson">
                Contact · Let&apos;s build
              </p>
              <h2 className="font-display mt-5 text-5xl font-medium leading-[0.98] text-bone sm:text-6xl">
                Hiring an{' '}
                <span className="font-serif-italic text-gradient-warm">AI engineer</span> who
                takes prototypes all the way to production?
              </h2>
              <p className="mt-6 max-w-xl text-[15.5px] leading-8 text-bone-dim">
                I&apos;m open to remote roles globally. Drop a note — I reply fast, and the
                Digital Twin is always live for a first-pass screen.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href={`mailto:${PERSONAL.email}`}
                  className="btn-primary"
                  data-testid="contact-email-cta"
                >
                  <Mail className="h-4 w-4" />
                  Email Areeb
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={PERSONAL.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  data-testid="contact-linkedin-cta"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  Connect on LinkedIn
                </a>
              </div>
            </div>

            <div className="reveal grid content-start gap-3">
              <a
                href={`mailto:${PERSONAL.email}`}
                className="card noise group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-[var(--ink-2)] text-crimson">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      Email
                    </p>
                    <p className="mt-0.5 text-[14px] text-bone">{PERSONAL.email}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-mute-deep transition-transform group-hover:rotate-12 group-hover:text-amber" />
              </a>

              <a
                href={`tel:${PERSONAL.phone}`}
                className="card noise group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-[var(--ink-2)] text-amber">
                    <MessageSquareMore className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      Phone
                    </p>
                    <p className="mt-0.5 text-[14px] text-bone">{PERSONAL.phone}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-mute-deep transition-transform group-hover:rotate-12 group-hover:text-amber" />
              </a>

              <a
                href={PERSONAL.github}
                target="_blank"
                rel="noreferrer"
                className="card noise group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-[var(--ink-2)] text-bone">
                    <GithubIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      GitHub
                    </p>
                    <p className="mt-0.5 text-[14px] text-bone">github.com/Areeb412</p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-mute-deep transition-transform group-hover:rotate-12 group-hover:text-amber" />
              </a>

              <a
                href={PERSONAL.linkedin}
                target="_blank"
                rel="noreferrer"
                className="card noise group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-[var(--ink-2)] text-sage">
                    <LinkedinIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute">
                      LinkedIn
                    </p>
                    <p className="mt-0.5 text-[14px] text-bone">muhammad-rana-areeb-sajid</p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-mute-deep transition-transform group-hover:rotate-12 group-hover:text-amber" />
              </a>
            </div>
          </div>
        </section>

        {/* ============================== FOOTER ============================== */}
        <footer className="mx-auto w-full max-w-7xl px-5 pb-12 pt-6 sm:px-8">
          <div className="rule mb-8" />
          <div className="flex flex-col items-start justify-between gap-4 text-mute-deep sm:flex-row sm:items-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em]">
              © {new Date().getFullYear()} · {PERSONAL.name} · Built with intent.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em]">
              Next.js · FastAPI · AWS · CloudFront
            </p>
          </div>
        </footer>

        {/* floating twin launcher */}
        <button
          type="button"
          onClick={() => setIsTwinOpen(true)}
          className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-3 rounded-full border border-line-strong glass-strong px-5 py-3 text-[13px] font-medium text-bone shadow-[0_18px_60px_rgba(0,0,0,0.55)] transition-all hover:scale-[1.03] hover:border-[rgba(217,74,94,0.55)]"
          data-testid="floating-twin"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--crimson)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--crimson)]" />
          </span>
          <Bot className="h-4 w-4 text-amber" />
          Talk to Twin
        </button>
      </main>

      {/* ============================== TWIN MODAL ============================== */}
      {isTwinOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,6,10,0.78)] px-4 py-6 backdrop-blur-md"
          data-testid="twin-modal"
        >
          <button
            type="button"
            aria-label="Close twin"
            onClick={() => setIsTwinOpen(false)}
            className="absolute inset-0"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Digital Twin"
            className="relative z-10 flex h-[min(88vh,820px)] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-line-strong glass-strong shadow-[0_40px_120px_rgba(0,0,0,0.7)] animate-rise-soft"
          >
            <div className="flex items-center justify-between border-b border-line bg-[rgba(7,6,10,0.6)] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--oxblood),#2a0a10)]">
                  <Bot className="h-5 w-5 text-bone" />
                </span>
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-crimson">
                    Conversation Mode
                  </p>
                  <h3 className="font-display text-[17px] font-medium text-bone">
                    Areeb&apos;s AI Digital Twin
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTwinOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-bone-dim transition-colors hover:border-[rgba(217,74,94,0.5)] hover:text-bone"
                data-testid="twin-close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 p-3 sm:p-4">
              <Twin
                title="Areeb's AI Digital Twin"
                subtitle="Grounded in this portfolio — projects, architecture, fit signals."
                starterPrompts={TWIN_QUESTION_CHIPS}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquareMore,
  Phone,
  Sparkles,
  X,
} from "lucide-react";

import Twin from "@/components/twin";
import {
  CERTIFICATIONS,
  EXPERIENCE,
  NAV_LINKS,
  PERSONAL,
  PROJECTS,
  ROLE_PILLARS,
  SKILL_GROUPS,
  STATS,
  TWIN_QUESTION_CHIPS,
} from "@/lib/constants";

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-400">{eyebrow}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">{title}</h2>
      <p className="text-base leading-7 text-zinc-400">{description}</p>
    </div>
  );
}

function ProjectFlipCard({
  project,
  featured = false,
}: {
  project: (typeof PROJECTS)[number];
  featured?: boolean;
}) {
  return (
    <article
      key={project.id}
      tabIndex={0}
      className={`group [perspective:1400px] ${featured ? "h-[34rem]" : "h-[31rem] max-lg:h-[32rem] max-md:h-[33rem]"}`}
    >
      <div className="relative h-full w-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateY(180deg)] group-focus-within:[transform:rotateY(180deg)]">
        <div className="absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] flex h-full flex-col overflow-hidden rounded-[2rem] border border-red-950/50 bg-[linear-gradient(180deg,rgba(20,8,10,0.98),rgba(8,4,5,0.98))] p-7 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-400">
                {featured ? "Featured" : project.category}
              </p>
              <h3 className="text-2xl font-semibold leading-tight text-zinc-50">{project.name}</h3>
              <p className="text-base leading-7 text-zinc-400">{project.tagline}</p>
            </div>
            {project.category ? (
              <div className="shrink-0 rounded-full border border-red-900/50 bg-red-950/35 px-3 py-1 text-xs uppercase tracking-[0.22em] text-red-200">
                {project.category}
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <span key={item} className="rounded-full bg-red-950/50 px-3 py-2 text-sm text-red-100">
                {item}
              </span>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-zinc-900 bg-black/30 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {featured ? "Production signal" : "Project signal"}
            </p>
            <p className="mt-3 text-sm leading-6 text-zinc-300">
              {project.outcome}
            </p>
          </div>

          <div className="mt-auto pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Hover or focus to flip
            </p>
          </div>
        </div>

        <div className="absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)] flex h-full flex-col overflow-hidden rounded-[2rem] border border-red-900/50 bg-[linear-gradient(180deg,rgba(46,7,11,0.98),rgba(15,4,6,0.98))] p-7 shadow-sm">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-300">{project.category}</p>
            <h3 className="text-2xl font-semibold leading-tight text-zinc-50">{project.name}</h3>
            <p className="text-base leading-7 text-zinc-300">{project.description}</p>
          </div>

          <div className="mt-6 rounded-2xl border border-red-950/60 bg-black/30 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Why it matters</p>
            <p className="mt-3 text-sm leading-6 text-zinc-300">{project.outcome}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.slice(0, 5).map((item) => (
              <span key={item} className="rounded-full bg-black/40 px-3 py-1.5 text-xs text-zinc-300">
                {item}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-6">
            {project.href ? (
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-red-700/60 bg-red-950/35 px-4 py-2 text-sm font-semibold text-red-100 transition hover:border-red-400 hover:text-white"
              >
                Open project
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const featuredProjects = PROJECTS.filter((project) => project.featured);
  const additionalProjects = PROJECTS.filter((project) => !project.featured);
  const [isTwinOpen, setIsTwinOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isTwinOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isTwinOpen]);

  return (
    <>
      <main className="relative overflow-hidden text-zinc-100">
        <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top,_rgba(185,28,28,0.34),_transparent_58%),radial-gradient(circle_at_88%_10%,_rgba(127,29,29,0.28),_transparent_26%),linear-gradient(180deg,#050203,#0a0506_42%,#120607_100%)]" />

        <header className="sticky top-0 z-20 border-b border-red-950/60 bg-[rgba(8,4,5,0.86)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
            <a href="#" className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-50">
              {PERSONAL.shortName}
            </a>

            <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="transition hover:text-red-300">
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setIsTwinOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-red-800/60 bg-red-950/45 px-4 py-2 text-sm font-medium text-red-50 transition hover:border-red-500 hover:bg-red-900/55"
            >
              Talk to my twin
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </header>

        <section className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 pb-16 pt-14 sm:px-8 lg:flex-row lg:items-end lg:pb-20 lg:pt-20">
          <div className="max-w-3xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-700/55 bg-red-950/45 px-4 py-2 text-sm text-red-200">
              <Sparkles className="h-4 w-4" />
              Production AI systems, in a darker shell
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500">
                {PERSONAL.title}
              </p>
              <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-zinc-50 sm:text-6xl">
                Building grounded AI systems that stay sharp under real production pressure.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-400">
                I am {PERSONAL.shortName}, an engineer focused on RAG, agentic workflows, and
                end-to-end AI deployment. This portfolio now keeps a darker visual language and a
                centered twin chat so the page stays out of the way while you talk.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {ROLE_PILLARS.map((pillar) => (
                <span
                  key={pillar}
                  className="rounded-full border border-zinc-800 bg-zinc-950/70 px-4 py-2 text-sm text-zinc-300 shadow-sm"
                >
                  {pillar}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#dc2626,#7f1d1d)] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Explore projects
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setIsTwinOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-red-900/65 px-5 py-3 text-sm font-semibold text-red-100 transition hover:border-red-500 hover:text-white"
              >
                <Bot className="h-4 w-4" />
                Open twin popup
              </button>
              <a
                href={PERSONAL.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-red-500 hover:text-white"
              >
                <GitBranch className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </div>

          <aside className="w-full max-w-xl rounded-[2rem] border border-red-950/60 bg-[linear-gradient(180deg,rgba(20,8,10,0.96),rgba(10,5,6,0.96))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.4)] backdrop-blur">
            <div className="flex items-center gap-4">
              <img
                src="/avatar.png"
                alt={`${PERSONAL.shortName} avatar`}
                className="h-20 w-20 rounded-3xl border border-red-950/60 object-cover shadow-md"
              />
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-zinc-50">{PERSONAL.shortName}</h2>
                <p className="text-sm text-zinc-400">{PERSONAL.title}</p>
                <p className="inline-flex items-center gap-2 text-sm text-zinc-500">
                  <MapPin className="h-4 w-4 text-red-400" />
                  {PERSONAL.location} | {PERSONAL.locationTag}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {STATS.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-zinc-900 bg-black/30 p-4">
                  <p className="text-2xl font-semibold text-zinc-50">{stat.value}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-3 text-sm text-zinc-400">
              <a
                href={`mailto:${PERSONAL.email}`}
                className="flex items-center gap-3 rounded-2xl border border-zinc-900 bg-black/25 px-4 py-3 transition hover:border-red-500/50 hover:bg-red-950/25"
              >
                <Mail className="h-4 w-4 text-red-400" />
                {PERSONAL.email}
              </a>
              <a
                href={`tel:${PERSONAL.phone}`}
                className="flex items-center gap-3 rounded-2xl border border-zinc-900 bg-black/25 px-4 py-3 transition hover:border-red-500/50 hover:bg-red-950/25"
              >
                <Phone className="h-4 w-4 text-red-400" />
                {PERSONAL.phone}
              </a>
              <a
                href={PERSONAL.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-zinc-900 bg-black/25 px-4 py-3 transition hover:border-red-500/50 hover:bg-red-950/25"
              >
                <ExternalLink className="h-4 w-4 text-red-400" />
                LinkedIn profile
              </a>
            </div>
          </aside>
        </section>

        <section id="about" className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
          <SectionHeading
            eyebrow="About"
            title="Engineering discipline meets founder-level systems thinking."
            description="Areeb moved from mechatronics into computer vision, then into production LLM systems. That path shows up in the work: practical architecture, interest in failure modes, and a bias toward shipping useful systems instead of impressive demos."
          />

          <div className="grid gap-4">
            <div className="rounded-[1.75rem] border border-red-950/50 bg-zinc-950/75 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Current focus</p>
              <p className="mt-4 text-base leading-7 text-zinc-300">
                RAG quality, multi-agent orchestration, tool-aware assistants, and deployment patterns
                that stay fast, affordable, and easy to operate.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-red-950/50 bg-zinc-950/75 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Operating style</p>
              <p className="mt-4 text-base leading-7 text-zinc-300">
                Direct, technically precise, and honest about tradeoffs. The twin is grounded in real
                project details so the conversation stays useful for recruiters and collaborators.
              </p>
            </div>
          </div>
        </section>

        <section id="skills" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <SectionHeading
            eyebrow="Skills"
            title="A stack centered on production LLM work."
            description="The strongest through-line is AI infrastructure work in Python and FastAPI, with supporting frontend and deployment experience when the product needs full ownership."
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <article
                key={group.category}
                className="rounded-[1.75rem] border border-red-950/45 bg-zinc-950/75 p-6 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-zinc-50">{group.category}</h3>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span key={item} className="rounded-full bg-black/45 px-3 py-2 text-sm text-zinc-300">
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <SectionHeading
            eyebrow="Projects"
            title="Proof points with shipped systems behind them."
            description="The strongest work blends production AI systems, applied ML, and the kind of systems thinking that also shows up in internal operations tooling and business workflows."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectFlipCard key={project.id} project={project} featured />
            ))}
          </div>

          <div className="mt-16 space-y-8">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-400">More from GitHub</p>
                <h3 className="mt-3 max-w-3xl text-2xl font-semibold leading-tight text-zinc-50">
                  Additional builds across ML, fine-tuning, forecasting, and analysis.
                </h3>
              </div>
              <a
                href={PERSONAL.github}
                target="_blank"
                rel="noreferrer"
                className="hidden rounded-full border border-red-900/60 px-4 py-2 text-sm font-semibold text-red-100 transition hover:border-red-500 md:inline-flex"
              >
                View GitHub
              </a>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {additionalProjects.map((project) => (
                <ProjectFlipCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <SectionHeading
            eyebrow="Experience"
            title="A timeline shaped by AI deployment, manufacturing, and systems ownership."
            description="That combination matters because it makes the twin credible when conversations move from models into delivery, cost, and operational reality."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {EXPERIENCE.map((item) => (
              <article
                key={`${item.company}-${item.role}`}
                className="rounded-[1.75rem] border border-red-950/45 bg-zinc-950/75 p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 text-sm text-zinc-500">
                  <BriefcaseBusiness className="h-4 w-4 text-red-400" />
                  {item.period}
                </div>
                <h3 className="mt-4 text-xl font-semibold text-zinc-50">{item.role}</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  {item.company} | {item.location}
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-6 text-zinc-300">
                  {item.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-red-500" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-[2rem] border border-red-950/55 bg-black/45 px-7 py-8 text-zinc-50 shadow-sm">
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.24em] text-zinc-500">
              <GraduationCap className="h-4 w-4 text-red-400" />
              Certifications
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {CERTIFICATIONS.map((certification) => (
                <p
                  key={certification}
                  className="rounded-2xl border border-zinc-900 bg-zinc-950/65 px-4 py-3 text-sm leading-6 text-zinc-300"
                >
                  {certification}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section id="twin" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] border border-red-950/50 bg-zinc-950/75 p-8 shadow-sm">
              <SectionHeading
                eyebrow="AI Twin"
                title="Open the chat in a centered popup and keep the page still."
                description="The twin now opens in a focused modal so only the chat interface moves while you talk. The page behind it stays locked in place."
              />

              <div className="mt-8 space-y-4 text-sm leading-7 text-zinc-300">
                <div className="flex items-start gap-3">
                  <MessageSquareMore className="mt-1 h-5 w-5 text-red-400" />
                  <p>
                    Ask about RAG experience, architecture tradeoffs, production AI, or project depth
                    without the whole screen jumping downward while messages stream in.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-1 h-5 w-5 text-red-400" />
                  <p>
                    Click the twin button here or use the floating launcher at the bottom-right corner.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsTwinOpen(true)}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#dc2626,#7f1d1d)] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <Bot className="h-4 w-4" />
                Launch twin
              </button>
            </div>

            <div className="rounded-[2rem] border border-red-950/50 bg-[linear-gradient(180deg,rgba(20,8,10,0.95),rgba(8,4,5,0.98))] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-400">Live interaction</p>
              <h3 className="mt-4 text-2xl font-semibold text-zinc-50">Focused chat, not a collapsing page section.</h3>
              <p className="mt-4 max-w-xl text-base leading-7 text-zinc-400">
                Keeping the twin in a centered overlay makes the conversation feel more like a dedicated
                tool window. It also prevents the main portfolio layout from shifting while chat history grows.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {TWIN_QUESTION_CHIPS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setIsTwinOpen(true)}
                    className="rounded-full border border-red-900/60 bg-red-950/30 px-3 py-2 text-sm text-red-100 transition hover:border-red-500 hover:bg-red-950/45"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <div className="rounded-[2.25rem] border border-red-950/50 bg-[linear-gradient(135deg,rgba(0,0,0,0.98),rgba(31,7,10,0.98))] px-8 py-10 text-zinc-50 shadow-[0_28px_80px_rgba(0,0,0,0.42)]">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-red-400">Contact</p>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Looking for someone who can take AI from prototype to production?
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
              Reach out directly or open the twin. The portfolio is built to make technical fit and
              project depth easy to evaluate quickly.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`mailto:${PERSONAL.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#dc2626,#7f1d1d)] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <Mail className="h-4 w-4" />
                Email Areeb
              </a>
              <a
                href={PERSONAL.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-red-900/60 px-5 py-3 text-sm font-semibold text-red-100 transition hover:border-red-500"
              >
                <ExternalLink className="h-4 w-4" />
                LinkedIn
              </a>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => setIsTwinOpen(true)}
          className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-3 rounded-full border border-red-800/60 bg-[linear-gradient(135deg,rgba(127,29,29,0.96),rgba(35,8,10,0.96))] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition hover:scale-[1.02] hover:brightness-110"
        >
          <Bot className="h-4 w-4" />
          Open Twin
        </button>
      </main>

      {isTwinOpen ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 px-4 py-6 backdrop-blur-sm">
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
            className="relative z-10 flex h-[min(88vh,820px)] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-red-900/60 bg-[#050203] shadow-[0_40px_120px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center justify-between border-b border-red-950/70 bg-black/60 px-5 py-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-400">Conversation Mode</p>
                <h3 className="mt-1 text-lg font-semibold text-zinc-50">Areeb&apos;s AI Digital Twin</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTwinOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-900/60 bg-red-950/35 text-red-100 transition hover:border-red-500 hover:bg-red-900/45"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 p-3 sm:p-4">
              <Twin
                title="Areeb's AI Digital Twin"
                subtitle="Focused chat window with stable scrolling inside the conversation panel."
                starterPrompts={TWIN_QUESTION_CHIPS}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

'use client';

import { useRef } from 'react';
import { DATA } from '@/lib/portfolio-data';
import { director } from '@/lib/engine/director';
import { useDirector } from '@/lib/engine/hooks';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function ContactBack() {
  const bgRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const bg = bgRef.current;
    const word = wordRef.current;
    if (!bg || !word) return;

    const isContact = state.activeId === 'contact';
    if (!isContact) {
      bg.style.visibility = 'hidden';
      bg.style.opacity = '0';
      return;
    }

    bg.style.visibility = 'visible';
    bg.style.opacity = '1';

    if (state.blade.active && state.blade.enteringContact) {
      const { e, skew } = state.blade;
      const { vh } = state;
      const topX = Math.max(0, e + skew);
      const botX = Math.max(0, e - skew);
      bg.style.clipPath = `polygon(0px 0px, ${topX.toFixed(1)}px 0px, ${botX.toFixed(1)}px ${vh}px, 0px ${vh}px)`;
    } else {
      bg.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
    }

    const m = state.scenes.contact;
    const enterEased = easeOutCubic(Math.min(1, m.enter * 1.15));
    word.style.opacity = String(enterEased);
    word.style.transform = `translate3d(0, ${((1 - enterEased) * 32).toFixed(1)}px, 0)`;
  });

  return (
    <div ref={bgRef} className="contact-back-wrap" aria-hidden="true">
      <div ref={wordRef} className="contact-giant-title">
        <span>{DATA.contact.headline[0]}</span>
        <span>{DATA.contact.headline[1]}</span>
      </div>
    </div>
  );
}

export function Contact({ onOpenTwin }: { onOpenTwin?: () => void }) {
  const frontRef = useRef<HTMLDivElement>(null);

  useDirector((state) => {
    const front = frontRef.current;
    if (!front) return;
    const m = state.scenes.contact;
    const isContact = state.activeId === 'contact';
    const bladePassed = !state.blade.active || state.blade.t > 0.55;
    const op = isContact && bladePassed ? easeOutCubic(m.enter) : 0;
    front.style.opacity = String(op);
    front.style.transform = `translate3d(0, ${((1 - op) * 24).toFixed(1)}px, 0)`;
    front.style.pointerEvents = op < 0.25 ? 'none' : 'auto';
  });

  return (
    <section
      id="contact"
      ref={(el) => director.registerSection('contact', el)}
      className="scene-section scene-contact"
    >
      <div className="scene-sticky">
        <div ref={frontRef} className="contact-front">
          <div className="contact-main">
            <div className="contact-email-wrap">
              <p className="section-label section-label--on-red">
                <span className="section-label-num">(06)</span> — {DATA.contact.label}
              </p>
              <a
                href={`mailto:${DATA.contact.email}`}
                className="contact-email"
                data-cursor="Write"
              >
                <span className="contact-email-user">{DATA.contact.emailUser}</span>
                <span className="contact-email-domain">{DATA.contact.emailDomain}</span>
                <span className="contact-email-underline" aria-hidden="true" />
              </a>
            </div>

            <div className="contact-links">
              {DATA.contact.links.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  download={'download' in item ? item.download : undefined}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="contact-link-row"
                  data-cursor={item.cursor}
                >
                  <span>{item.label}</span>
                  <span className="contact-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
              {onOpenTwin ? (
                <button
                  type="button"
                  onClick={onOpenTwin}
                  className="contact-link-row contact-link-btn"
                  data-cursor="Twin"
                >
                  <span>Talk to AI Twin</span>
                  <span className="contact-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              ) : null}
            </div>
          </div>

          <footer className="contact-footer">
            <span>
              © {DATA.contact.year} {DATA.identity.fullName}
            </span>
            <button
              type="button"
              onClick={() => director.scrollToTop()}
              className="contact-back-top"
              data-cursor="Top"
            >
              Back to top ↑
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}

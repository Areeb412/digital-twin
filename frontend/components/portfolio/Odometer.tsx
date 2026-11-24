'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface OdometerHandle {
  setProgress: (progress: number) => void;
}

interface OdometerProps {
  target: number;
  start?: number;
  suffix?: string;
  className?: string;
  digitCount?: number;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const Odometer = forwardRef<OdometerHandle, OdometerProps>(function Odometer(
  { target, start = 0, suffix = '', className = '', digitCount },
  ref,
) {
  const maxStr = String(Math.max(Math.abs(target), Math.abs(start)));
  const cols = digitCount ?? maxStr.length;
  const colRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useImperativeHandle(ref, () => ({
    setProgress(rawP: number) {
      const p = Math.max(0, Math.min(1, rawP));
      const eased = smoothstep(0, 1, p);
      const rawVal = start + (target - start) * eased;
      const val = Math.abs(rawVal - target) < 1e-6 ? target : rawVal;

      for (let i = 0; i < cols; i++) {
        const el = colRefs.current[i];
        if (!el) continue;
        const place = Math.pow(10, cols - 1 - i);
        const digitFloat = (val / place) % 10;
        const whole = Math.floor(digitFloat);
        let frac = digitFloat - whole;

        if (i === cols - 1) {
          frac = smoothstep(0.55, 1.0, frac);
        } else {
          const lowerRem = val % place;
          const carryStart = place - 0.45;
          frac = lowerRem > carryStart ? smoothstep(carryStart, place, lowerRem) : 0;
        }

        const displayDigit = whole + frac;
        el.style.transform = `translate3d(0, ${-displayDigit * (100 / 11)}%, 0)`;
      }
    },
  }));

  const initialCols = Array.from({ length: cols }).map((_, idx) => {
    const place = Math.pow(10, cols - 1 - idx);
    return Math.floor((start / place) % 10);
  });

  return (
    <span className={`odometer ${className}`}>
      {Array.from({ length: cols }).map((_, idx) => (
        <span key={idx} className="odometer-col" aria-hidden="true">
          <span
            ref={(el) => {
              colRefs.current[idx] = el;
            }}
            className="odometer-strip"
            style={{ transform: `translate3d(0, ${-initialCols[idx] * (100 / 11)}%, 0)` }}
          >
            {DIGITS.map((d, dIdx) => (
              <span key={dIdx} className="odometer-digit">
                {d}
              </span>
            ))}
          </span>
        </span>
      ))}
      {suffix ? <span className="odometer-suffix">{suffix}</span> : null}
    </span>
  );
});

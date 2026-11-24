'use client';

export interface ShotMeta {
  from: number;
  to: number;
  box: [number, number, number, number];
  cx: number;
}

export interface FrameManifest {
  w: number;
  h: number;
  count: number;
  shots: ShotMeta[];
}

type Listener = (loaded: number, total: number, progress: number) => void;

export function isValidImage(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

class FrameStore {
  manifest: FrameManifest | null = null;
  frames: (HTMLImageElement | null)[] = [];
  loadedCount = 0;
  readyCount = 0;
  version = 0;
  isReady = false;
  private listeners = new Set<Listener>();
  private readyResolvers: (() => void)[] = [];
  private started = false;

  onProgress(fn: Listener): () => void {
    this.listeners.add(fn);
    const total = this.manifest?.count ?? 240;
    const target = Math.min(10, Math.max(1, total));
    fn(this.loadedCount, total, Math.min(1, this.loadedCount / target));
    return () => {
      this.listeners.delete(fn);
    };
  }

  waitUntilReady(): Promise<void> {
    if (this.isReady) return Promise.resolve();
    return new Promise((resolve) => {
      this.readyResolvers.push(resolve);
    });
  }

  private markReady(): void {
    if (this.isReady) return;
    this.isReady = true;
    for (const res of this.readyResolvers) res();
    this.readyResolvers = [];
  }

  private emit(): void {
    const total = this.manifest?.count ?? 240;
    const target = Math.min(10, Math.max(1, total));
    const progress = Math.min(1, this.loadedCount / target);
    for (const fn of this.listeners) {
      fn(this.loadedCount, total, progress);
    }
    if (!this.isReady && this.loadedCount >= target) {
      this.markReady();
    }
  }

  async start(): Promise<void> {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;

    const safetyTimer = window.setTimeout(() => {
      this.markReady();
    }, 2200);

    try {
      const resp = await fetch('/frames/manifest.json');
      const manifest: FrameManifest = await resp.json();
      this.manifest = manifest;
      this.frames = new Array(manifest.count).fill(null);
      this.version += 1;

      const isMobile = window.innerWidth < 820;
      const folder = isMobile ? 'sm' : 'lg';

      // Load opening frame, shot boundaries, and immediate Hero frames first
      const order: number[] = [];
      const seen = new Set<number>();
      const pushIdx = (idx: number) => {
        if (idx >= 0 && idx < manifest.count && !seen.has(idx)) {
          seen.add(idx);
          order.push(idx);
        }
      };

      pushIdx(0);
      for (const shot of manifest.shots) {
        pushIdx(shot.from);
        pushIdx(shot.to);
      }
      for (let i = 0; i <= 20; i += 2) {
        pushIdx(i);
      }
      for (const stride of [8, 4, 2, 1]) {
        for (let i = 0; i < manifest.count; i += stride) {
          pushIdx(i);
        }
      }

      const concurrency = 10;
      let cursor = 0;

      const tryLoadImage = async (src: string): Promise<HTMLImageElement | null> => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        try {
          await img.decode();
        } catch {
          await new Promise<void>((res) => {
            if (img.complete) return res();
            img.onload = () => res();
            img.onerror = () => res();
          });
        }
        return isValidImage(img) ? img : null;
      };

      const loadOne = async (idx: number) => {
        const padded = String(idx).padStart(3, '0');
        const baseSrc = `/frames/${folder}/f${padded}.webp`;
        let validImg: HTMLImageElement | null = null;

        for (let attempt = 0; attempt < 3; attempt++) {
          const src = attempt === 0 ? baseSrc : `${baseSrc}?r=${attempt}`;
          validImg = await tryLoadImage(src);
          if (validImg) break;
          await new Promise((res) => setTimeout(res, 350));
        }

        if (validImg) {
          this.frames[idx] = validImg;
          this.loadedCount += 1;
          this.version += 1;
        }
        this.emit();
      };

      const worker = async () => {
        while (cursor < order.length) {
          const idx = order[cursor++];
          await loadOne(idx);
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));
      this.markReady();
    } finally {
      window.clearTimeout(safetyTimer);
    }
  }

  getShot(shotIndex: number): ShotMeta | null {
    return this.manifest?.shots[shotIndex] ?? null;
  }

  getFrameInShot(frameIdx: number, shotIndex: number): HTMLImageElement | null {
    const shot = this.getShot(shotIndex);
    if (!shot) {
      const direct = this.frames[frameIdx];
      if (isValidImage(direct)) return direct;
      if (isValidImage(this.frames[0])) return this.frames[0];
      return this.frames.find((f) => isValidImage(f)) ?? null;
    }

    const clamped = Math.max(shot.from, Math.min(shot.to, frameIdx));
    const exact = this.frames[clamped];
    if (isValidImage(exact)) return exact;

    let bestOffset = 1;
    const maxSpan = shot.to - shot.from;
    while (bestOffset <= maxSpan) {
      const right = clamped + bestOffset;
      if (right <= shot.to && isValidImage(this.frames[right])) return this.frames[right];
      const left = clamped - bestOffset;
      if (left >= shot.from && isValidImage(this.frames[left])) return this.frames[left];
      bestOffset++;
    }

    // Fallback across all loaded frames if this shot hasn't finished loading yet
    if (isValidImage(this.frames[0])) return this.frames[0];
    return this.frames.find((f) => isValidImage(f)) ?? null;
  }
}

export const frameStore = new FrameStore();

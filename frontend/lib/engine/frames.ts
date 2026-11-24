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

class FrameStore {
  manifest: FrameManifest | null = null;
  frames: (HTMLImageElement | null)[] = [];
  loadedCount = 0;
  readyCount = 0;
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

      const loadOne = async (idx: number) => {
        const padded = String(idx).padStart(3, '0');
        const img = new Image();
        img.decoding = 'async';
        img.src = `/frames/${folder}/f${padded}.webp`;
        try {
          await img.decode();
        } catch {
          await new Promise<void>((res) => {
            if (img.complete) return res();
            img.onload = () => res();
            img.onerror = () => res();
          });
        }
        this.frames[idx] = img;
        this.loadedCount += 1;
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
    if (!shot) return this.frames[frameIdx] ?? null;
    const clamped = Math.max(shot.from, Math.min(shot.to, frameIdx));
    if (this.frames[clamped]) return this.frames[clamped];

    let bestOffset = 1;
    const maxSpan = shot.to - shot.from;
    while (bestOffset <= maxSpan) {
      const right = clamped + bestOffset;
      if (right <= shot.to && this.frames[right]) return this.frames[right];
      const left = clamped - bestOffset;
      if (left >= shot.from && this.frames[left]) return this.frames[left];
      bestOffset++;
    }
    return null;
  }
}

export const frameStore = new FrameStore();

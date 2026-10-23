import { decodeGif, type DecodedGif } from './gif-codec.js';

export type AnimationMode = 'auto' | 'play' | 'pause';
export interface GifPlaybackOptions {
  readonly mode?: AnimationMode;
  readonly speed?: number;
  readonly controls?: boolean;
  readonly respectReducedMotion?: boolean;
}

/** A GIF filename or explicit animation hint. Other image types remain native images. */
export function isGifAsset(source: string, hint = false): boolean {
  return hint || /^data:image\/gif;/i.test(source) || /\.gif(?:[?#]|$)/i.test(source);
}
export function normalizedSpeed(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) ? Math.min(4, Math.max(0.25, value)) : 1;
}

// A small bounded cache avoids parsing the same watermark repeatedly when preview changes.
const decodedCache = new Map<string, Promise<DecodedGif>>();
async function loadDecoded(source: string): Promise<DecodedGif> {
  const existing = decodedCache.get(source);
  if (existing) return existing;
  const promise = (async () => {
    const response = await fetch(source, { mode: 'cors' });
    if (!response.ok) throw Error(`GIF request failed: ${response.status}`);
    if (Number(response.headers.get('content-length')) > 12 * 1024 * 1024) throw Error('GIF exceeds size limit');
    const bytes = new Uint8Array(await response.arrayBuffer());
    return decodeGif(bytes);
  })();
  decodedCache.set(source, promise);
  if (decodedCache.size > 4) decodedCache.delete(decodedCache.keys().next().value!);
  try { return await promise; }
  catch (error) { if (decodedCache.get(source) === promise) decodedCache.delete(source); throw error; }
}

/** Per-image lifecycle. GIF decoding is opt-in; native rendering remains the fallback. */
export class GifPlayer {
  private canvas?: HTMLCanvasElement;
  private frames?: DecodedGif;
  private frame = 0;
  private elapsed = 0;
  private lastTimestamp: number | undefined;
  private raf = 0;
  private disposed = false;
  private requestedPlaying = true;
  private rate = 1;
  private observer?: IntersectionObserver;
  private visible = true;
  private still = false;
  private decodeAttempted = false;

  constructor(private readonly img: HTMLImageElement, readonly source: string, private controls = false) {
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(entries => {
        this.visible = entries[0]?.isIntersecting ?? true;
        this.sync();
      });
      this.observer.observe(img);
    }
  }

  get playing(): boolean { return this.requestedPlaying; }
  get speedSupported(): boolean { return !!this.frames && this.frames.frames.length > 1; }

  configure(playing: boolean, rate: number, controls: boolean): void {
    if (this.disposed) return;
    this.requestedPlaying = playing;
    this.rate = normalizedSpeed(rate);
    this.controls = controls;
    // Controlled animations need frame decoding for accurate pause, resume and rate.
    if ((controls || rate !== 1) && !this.decodeAttempted) {
      this.decodeAttempted = true;
      void this.decode();
    }
    this.sync();
  }

  private async decode(): Promise<void> {
    try {
      const frames = await loadDecoded(this.source);
      if (this.disposed || !(this.img.isConnected || this.snapshot?.isConnected || this.canvas?.isConnected)) return;
      const canvas = document.createElement('canvas');
      canvas.className = this.img.className;
      canvas.style.cssText = this.img.style.cssText;
      canvas.width = frames.width; canvas.height = frames.height;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', this.img.alt || 'Animated graphic');
      this.frames = frames;
      this.canvas = canvas;
      this.frame = 0; this.elapsed = 0;
      this.drawFrame();
      (this.snapshot ?? this.img).replaceWith(canvas);
      this.still = false;
      this.snapshot = undefined;
      this.observer?.disconnect(); this.observer?.observe(canvas);
      this.sync();
    } catch { /* Cross-origin and oversized GIFs use native playback / still snapshot. */ }
  }

  private snapshot: HTMLCanvasElement | undefined;
  private drawFrame(): void {
    if (!this.canvas || !this.frames) return;
    const context = this.canvas.getContext('2d');
    if (!context) return;
    const frame = this.frames.frames[this.frame]!;
    context.putImageData(new ImageData(frame.pixels.slice(), this.frames.width, this.frames.height), 0, 0);
  }
  private freezeNative(): void {
    if (this.still || this.frames) return;
    if (!this.img.complete || !this.img.naturalWidth) {
      this.img.addEventListener('load', () => this.sync(), { once: true }); return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = this.img.naturalWidth; canvas.height = this.img.naturalHeight;
    canvas.className = this.img.className; canvas.style.cssText = this.img.style.cssText;
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', this.img.alt || 'Paused GIF');
    try { canvas.getContext('2d')?.drawImage(this.img, 0, 0); }
    catch { return; }
    this.img.replaceWith(canvas);
    this.snapshot = canvas;
    this.img.removeAttribute('src'); // release native decoder while paused
    this.still = true;
    this.observer?.disconnect(); this.observer?.observe(canvas);
  }
  private resumeNative(): void {
    if (!this.still || !this.snapshot) return;
    this.snapshot.replaceWith(this.img);
    this.snapshot = undefined; this.still = false;
    this.img.src = this.source; // native GIF resumes from its first frame
    this.observer?.disconnect(); this.observer?.observe(this.img);
  }
  private tick = (timestamp: number): void => {
    this.raf = 0;
    if (this.disposed || !this.frames || !this.canvas?.isConnected || !this.requestedPlaying || !this.visible || document.hidden) return;
    const delta = this.lastTimestamp === undefined ? 0 : Math.min(200, timestamp - this.lastTimestamp);
    this.lastTimestamp = timestamp;
    this.elapsed += delta * this.rate;
    let changed = false;
    let steps = 0;
    while (this.elapsed >= this.frames.frames[this.frame]!.delayMs && steps++ < 20) {
      this.elapsed -= this.frames.frames[this.frame]!.delayMs;
      this.frame = (this.frame + 1) % this.frames.frames.length;
      changed = true;
    }
    if (changed) this.drawFrame();
    this.raf = requestAnimationFrame(this.tick);
  };
  private sync(): void {
    if (this.disposed) return;
    if (this.frames) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0; this.lastTimestamp = undefined;
      if (this.requestedPlaying && this.visible && !document.hidden && this.canvas?.isConnected) this.raf = requestAnimationFrame(this.tick);
    } else if (this.requestedPlaying) this.resumeNative();
    else this.freezeNative();
  }
  visibilityChanged(): void { this.sync(); }
  destroy(): void {
    this.disposed = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.observer?.disconnect();
  }
}

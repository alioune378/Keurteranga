'use client';

import { ArrowRight, ChevronLeft, ChevronRight, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { ReelClip } from '@/config/reel';
import { cn } from '@/lib/utils';

type Locale = 'fr' | 'en';

const copy = {
  fr: {
    tag: 'L’atelier en vidéo',
    title: 'Vivez l’après-midi, du pilon à l’ataya',
    intro: 'Filmé pendant un vrai atelier à Mermoz. Touchez un moment pour le regarder en plein écran, avec le son.',
    watch: 'Regarder',
    watchAll: 'Tout regarder',
    close: 'Fermer',
    prev: 'Moment précédent',
    next: 'Moment suivant',
    sound: 'Activer le son',
    mute: 'Couper le son',
    endTitle: 'À votre tour de passer à table',
    endText: 'Petits groupes, en français ou en anglais, à la maison à Mermoz.',
    book: 'Réserver ma place',
    replay: 'Revoir',
    of: 'sur'
  },
  en: {
    tag: 'The workshop on film',
    title: 'Live the afternoon, from mortar to ataya',
    intro: 'Filmed during a real workshop in Mermoz. Tap a moment to watch it full screen, with sound.',
    watch: 'Watch',
    watchAll: 'Watch it all',
    close: 'Close',
    prev: 'Previous moment',
    next: 'Next moment',
    sound: 'Turn sound on',
    mute: 'Mute',
    endTitle: 'Your turn to join the table',
    endText: 'Small groups, in French or English, at the house in Mermoz.',
    book: 'Book my place',
    replay: 'Watch again',
    of: 'of'
  }
};

/** Plays a muted loop only while the card is on screen (saves data on phones). */
function ReelCard({ clip, index, locale, onOpen }: { clip: ReelClip; index: number; locale: Locale; onOpen: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const c = copy[locale];

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.6 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <li className="w-[13.5rem] shrink-0 snap-center sm:w-[15rem] lg:w-[16.5rem]">
      <button
        type="button"
        onClick={onOpen}
        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-[1.75rem] bg-kola-800 text-left shadow-lift ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-saffron-300"
        aria-label={`${c.watch} — ${clip.title[locale]}`}
      >
        <video
          ref={ref}
          src={clip.video}
          poster={clip.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30" />
        <span className="absolute left-4 top-4 font-display text-sm font-semibold tracking-widest text-white/80">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition group-hover:bg-saffron-300 group-hover:text-kola-900">
          <Play className="h-4 w-4 translate-x-[1px] fill-current" aria-hidden="true" />
        </span>
        <span className="absolute inset-x-0 bottom-0 p-4">
          <span className="block font-hand text-[1.7rem] leading-none text-saffron-300">{clip.label[locale]}</span>
          <span className="mt-1.5 block font-display text-lg font-semibold leading-snug text-white">{clip.title[locale]}</span>
        </span>
      </button>
    </li>
  );
}

/** Full-screen "stories" viewer: progress bars, tap left/right, sound, booking card at the end. */
function Viewer({ clips, start, locale, onClose }: { clips: ReelClip[]; start: number; locale: Locale; onClose: () => void }) {
  const c = copy[locale];
  const [i, setI] = useState(start);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const done = i >= clips.length;

  const next = useCallback(() => setI((n) => Math.min(n + 1, clips.length)), [clips.length]);
  const prev = useCallback(() => setI((n) => Math.max(n - 1, 0)), []);

  // lock page scroll, keyboard controls, focus
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [next, prev, onClose]);

  useEffect(() => {
    setProgress(0);
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {
      // browser refused sound without a gesture → retry muted
      setMuted(true);
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [i]);

  // React does not reliably sync the `muted` attribute — set the property directly
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted, i]);

  const clip = clips[i];

  return (
    <div role="dialog" aria-modal="true" aria-label={c.tag} className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <div className="relative h-full w-full max-w-[min(100vw,calc(100svh*9/16))] overflow-hidden sm:h-[min(100svh,56rem)] sm:rounded-[1.5rem]">
        {/* progress */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1">
          {clips.map((k, n) => (
            <span key={k.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
              <span
                className="block h-full rounded-full bg-white"
                style={{ width: n < i ? '100%' : n === i ? `${progress * 100}%` : '0%' }}
              />
            </span>
          ))}
        </div>

        <div className="absolute inset-x-3 top-7 z-20 flex items-center justify-between">
          <span className="text-xs font-semibold tracking-widest text-white/80">
            {done ? '' : `${String(i + 1).padStart(2, '0')} ${c.of} ${String(clips.length).padStart(2, '0')}`}
          </span>
          <span className="flex gap-2">
            {!done && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
                aria-label={muted ? c.sound : c.mute}
              >
                {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
              </button>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
              aria-label={c.close}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </span>
        </div>

        {done ? (
          <div className="flex h-full flex-col items-center justify-center bg-kola-900 px-8 text-center text-white">
            <p lang="wo" className="font-hand text-[2.2rem] leading-none text-saffron-300">Dalal ak jàmm</p>
            <h3 className="mt-4 text-display-md text-white">{c.endTitle}</h3>
            <p className="mt-3 max-w-xs leading-relaxed text-white/75">{c.endText}</p>
            <Link href="/reservation" onClick={onClose} className="btn-gold btn-lg mt-8">
              {c.book} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button type="button" onClick={() => setI(0)} className="mt-5 text-sm font-semibold text-white/70 underline underline-offset-4">
              {c.replay}
            </button>
          </div>
        ) : (
          <>
            <video
              key={clip.id}
              ref={ref}
              src={clip.video}
              poster={clip.poster}
              playsInline
              autoPlay
              muted={muted}
              preload="auto"
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration) setProgress(v.currentTime / v.duration);
              }}
              onEnded={next}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* tap zones */}
            <button type="button" onClick={prev} aria-label={c.prev} className="absolute inset-y-0 left-0 z-10 w-1/3" />
            <button type="button" onClick={next} aria-label={c.next} className="absolute inset-y-0 right-0 z-10 w-2/3" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 pb-8">
              <p className="font-hand text-[2rem] leading-none text-saffron-300">{clip.label[locale]}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">{clip.title[locale]}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-white/85">{clip.text[locale]}</p>
            </div>
          </>
        )}

        {/* desktop arrows */}
        <button type="button" onClick={prev} aria-label={c.prev} disabled={i === 0} className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur disabled:opacity-0 md:inline-flex">
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <button type="button" onClick={next} aria-label={c.next} disabled={done} className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur disabled:opacity-0 md:inline-flex">
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ExperienceReel({ clips, locale, className }: { clips: ReelClip[]; locale: Locale; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const c = copy[locale];
  if (!clips.length) return null;

  return (
    <section className={cn('overflow-hidden bg-kola-900 py-20 text-white md:py-28', className)} aria-labelledby="reel-title">
      <div className="container flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-hand text-[1.9rem] leading-none text-saffron-300">{c.tag}</p>
          <h2 id="reel-title" className="mt-3 text-display-xl text-white">{c.title}</h2>
          <p className="mt-4 max-w-lg text-[1.05rem] leading-relaxed text-white/75">{c.intro}</p>
        </div>
        <button type="button" onClick={() => setOpen(0)} className="btn-gold btn-lg">
          <Play className="h-4 w-4 fill-current" aria-hidden="true" /> {c.watchAll}
        </button>
      </div>

      <ol className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:gap-5 md:px-10">
        {clips.map((clip, n) => (
          <ReelCard key={clip.id} clip={clip} index={n} locale={locale} onOpen={() => setOpen(n)} />
        ))}
      </ol>

      {open !== null && <Viewer clips={clips} start={open} locale={locale} onClose={() => setOpen(null)} />}
    </section>
  );
}

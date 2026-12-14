import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import footballImg from '../assets/showcase/football.jpg';
import mountainsImg from '../assets/showcase/mountains.jpg';
import sunsetImg from '../assets/showcase/sunset.jpg';

interface ShowcaseCaption {
  text: string;
  label: string;
  isSerif?: boolean;
}

interface ShowcaseScene {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  captions: readonly [ShowcaseCaption, ShowcaseCaption];
}

const SHOWCASE_SCENES: readonly ShowcaseScene[] = [
  {
    id: 'sunset',
    title: 'Golden sunset',
    imageSrc: sunsetImg,
    imageAlt: 'Golden coastal sunset over calm ocean waves',
    captions: [
      { text: 'Lost in the last light.', label: 'Aesthetic', isSerif: true },
      { text: 'കടലിൽ അലിഞ്ഞൊരു സായാഹ്നം', label: 'Malayalam' },
    ],
  },
  {
    id: 'football',
    title: 'Football',
    imageSrc: footballImg,
    imageAlt: 'Classic soccer ball on green turf in warm stadium light',
    captions: [
      { text: 'The game speaks for itself.', label: 'Attitude' },
      { text: 'Golden era.', label: 'Minimal', isSerif: true },
    ],
  },
  {
    id: 'mountains',
    title: 'Mountain landscape',
    imageSrc: mountainsImg,
    imageAlt: 'Misty layered mountain ridges at soft dawn light',
    captions: [
      { text: 'Somewhere beyond the noise.', label: 'Poetic', isSerif: true },
      { text: 'A little closer to peace.', label: 'Calm' },
    ],
  },
] as const;

const SCENE_INTERVAL_MS = 6800;

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_SCENES.length);
    }, SCENE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeScene = SHOWCASE_SCENES[activeIndex];

  return (
    <div
      aria-label="Example photo-to-caption showcase"
      className="relative"
    >
      {/* Desktop & Tablet Composition */}
      <div className="hidden md:flex md:flex-col md:items-end">
        <div className="relative mr-6 flex items-center justify-center py-1 pl-20 pr-6">
          {/* Central Framed Portrait Photograph */}
          <div className="relative w-[172px] -rotate-2 rounded-xl border border-border-strong/80 bg-surface p-2 pb-3 shadow-[0_16px_38px_-10px_rgba(33,24,47,0.16),0_2px_8px_rgba(33,24,47,0.06)] transition-transform duration-500">
            <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg bg-bg ring-1 ring-border">
              {SHOWCASE_SCENES.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <img
                    key={scene.id}
                    src={scene.imageSrc}
                    alt={scene.imageAlt}
                    width={540}
                    height={720}
                    className={[
                      'absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out',
                      isActive
                        ? 'scale-100 opacity-100'
                        : 'scale-[1.03] opacity-0',
                    ].join(' ')}
                  />
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between px-0.5">
              <span className="text-[10px] font-medium tracking-wide text-muted">
                {activeScene.title}
              </span>
              <span className="text-[10px] font-semibold tabular-nums text-accent-secondary">
                0{activeIndex + 1}/0{SHOWCASE_SCENES.length}
              </span>
            </div>
          </div>

          {/* Floating Snippet 1 (Top-Left) */}
          <div
            key={`${activeScene.id}-top`}
            className="animate-snippet-in pointer-events-none absolute top-4 left-0 z-10 max-w-[196px]"
          >
            <div className="animate-float-a rounded-xl border border-border-strong/80 bg-surface/95 px-3.5 py-2 shadow-[0_10px_26px_-6px_rgba(33,24,47,0.12),0_1px_3px_rgba(33,24,47,0.05)]">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-lavender" />
                <span className="text-[10px] font-semibold tracking-[0.11em] text-accent-secondary uppercase">
                  {activeScene.captions[0].label}
                </span>
              </div>
              <p
                className={[
                  'mt-0.5 text-ink',
                  activeScene.captions[0].isSerif
                    ? 'font-editorial text-[17px] leading-snug italic'
                    : 'font-display text-xs leading-snug font-semibold',
                ].join(' ')}
              >
                &ldquo;{activeScene.captions[0].text}&rdquo;
              </p>
            </div>
          </div>

          {/* Floating Snippet 2 (Bottom-Right) */}
          <div
            key={`${activeScene.id}-bottom`}
            style={{ animationDelay: '90ms' }}
            className="animate-snippet-in pointer-events-none absolute right-0 bottom-5 z-10 max-w-[205px]"
          >
            <div className="animate-float-b rounded-xl border border-lavender/80 bg-selected/95 px-3.5 py-2 shadow-[0_10px_26px_-6px_rgba(75,46,131,0.14),0_1px_3px_rgba(33,24,47,0.05)]">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="text-[10px] font-semibold tracking-[0.11em] text-accent uppercase">
                  {activeScene.captions[1].label}
                </span>
              </div>
              <p
                className={[
                  'mt-0.5 text-ink',
                  activeScene.captions[1].isSerif
                    ? 'font-editorial text-[17px] leading-snug italic'
                    : 'text-xs leading-snug font-medium',
                ].join(' ')}
              >
                {activeScene.captions[1].text}
              </p>
            </div>
          </div>
        </div>

        {/* Accessible Scene Indicators & Pause Control */}
        <div className="mt-2.5 mr-6 flex items-center gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="Showcase scenes">
            {SHOWCASE_SCENES.map((scene, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${scene.title} example`}
                  aria-current={active ? 'true' : undefined}
                  className={[
                    'h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    active
                      ? 'w-5 bg-accent'
                      : 'w-1.5 bg-lavender/70 hover:bg-accent-secondary',
                  ].join(' ')}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            aria-label={
              isPaused
                ? 'Resume showcase rotation'
                : 'Pause showcase rotation'
            }
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border-strong/80 bg-surface/90 text-muted transition-colors hover:border-lavender hover:bg-selected/70 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isPaused ? (
              <Play className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Simplified Compact Mobile Showcase */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border-strong/75 bg-surface/95 p-2.5 shadow-[0_4px_16px_-6px_rgba(33,24,47,0.07)] md:hidden">
        <div className="relative aspect-3/4 w-12 shrink-0 overflow-hidden rounded-lg bg-bg ring-1 ring-border">
          {SHOWCASE_SCENES.map((scene, idx) => (
            <img
              key={scene.id}
              src={scene.imageSrc}
              alt={scene.imageAlt}
              width={540}
              height={720}
              className={[
                'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
                idx === activeIndex ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold tracking-wider text-accent-secondary uppercase">
              {activeScene.title}
            </span>
            <span className="text-border-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-[10px] font-medium text-muted">
              {activeScene.captions[0].label}
            </span>
          </div>
          <p className="font-editorial truncate text-base leading-snug italic text-ink">
            &ldquo;{activeScene.captions[0].text}&rdquo;
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-pressed={isPaused}
          aria-label={
            isPaused ? 'Resume showcase rotation' : 'Pause showcase rotation'
          }
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-bg/70 text-muted transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isPaused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

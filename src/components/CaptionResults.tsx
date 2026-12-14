import { AlertCircle, Check, Copy, RefreshCw } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import type { GeneratedCaption } from '../types/caption';
import { copyTextToClipboard } from '../utils/clipboard';
import { CaptionItem } from './CaptionItem';

interface CaptionResultsProps {
  sectionRef?: RefObject<HTMLElement | null>;
  captions: GeneratedCaption[];
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

export function CaptionResults({
  sectionRef,
  captions,
  isLoading,
  loadingMessage,
  error,
  canRegenerate,
  onRegenerate,
}: CaptionResultsProps) {
  const [copiedForCaptions, setCopiedForCaptions] = useState<
    GeneratedCaption[] | null
  >(null);

  const copiedAll = copiedForCaptions === captions;

  useEffect(() => {
    if (!copiedAll) return;
    const timer = window.setTimeout(() => setCopiedForCaptions(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedAll]);

  const handleCopyAll = async () => {
    if (captions.length === 0) return;
    const formatted = captions.map((item) => item.text).join('\n\n');
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedForCaptions(captions);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Generated captions"
      aria-live="polite"
      className="mt-9 scroll-mt-4 border-t border-border/80 pt-7"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl">
            Generated{' '}
            <span className="font-editorial text-[24px] font-normal italic text-accent sm:text-[26px]">
              captions
            </span>
          </h2>
          {captions.length > 0 && !isLoading && (
            <span className="rounded-full bg-selected px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-accent">
              {captions.length} {captions.length === 1 ? 'caption' : 'captions'}
            </span>
          )}
        </div>

        {(captions.length > 0 || error) && !isLoading && (
          <div className="flex flex-wrap items-center gap-2">
            {canRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-all duration-150 hover:border-lavender hover:bg-selected/55 hover:text-accent active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RefreshCw
                  className="h-3.5 w-3.5 text-accent-secondary"
                  aria-hidden="true"
                />
                <span>Regenerate</span>
              </button>
            )}

            {captions.length > 0 && (
              <button
                type="button"
                onClick={() => void handleCopyAll()}
                className={[
                  'inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  copiedAll
                    ? 'animate-copy-pop border-lavender bg-selected text-accent'
                    : 'border-border bg-surface text-ink hover:border-lavender hover:bg-selected/55 hover:text-accent',
                ].join(' ')}
              >
                {copiedAll ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied all</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-accent-secondary"
                      aria-hidden="true"
                    />
                    <span>Copy all</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div
          className="animate-fade-scale overflow-hidden rounded-2xl border border-border-strong/75 bg-surface shadow-[0_6px_24px_-6px_rgba(33,24,47,0.07),0_1px_3px_rgba(33,24,47,0.04)]"
          role="status"
        >
          <div className="flex items-center gap-2.5 border-b border-border bg-bg/50 px-5 py-3">
            <span
              className="h-2 w-2 animate-pulse rounded-full bg-accent"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-accent">
              {loadingMessage}
            </span>
          </div>

          <ul className="divide-y divide-border">
            {Array.from({ length: 4 }).map((_, idx) => (
              <li key={idx} className="px-5 py-4 sm:px-6">
                <div className="mb-2.5 flex items-center gap-2">
                  <div className="h-3 w-5 animate-pulse rounded bg-selected" />
                  <div className="h-4 w-20 animate-pulse rounded-full bg-bg ring-1 ring-border" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-selected/75" />
                  <div className="h-4 w-2/5 animate-pulse rounded bg-selected/45" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div
          role="alert"
          className="animate-fade-scale flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/75 p-4 sm:flex-row sm:items-center sm:px-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-red-900">
                Could not generate captions
              </p>
              <p className="mt-0.5 text-xs text-red-700">{error}</p>
            </div>
          </div>

          {canRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-surface px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </button>
          )}
        </div>
      )}

      {/* Editorial Empty State */}
      {!isLoading && !error && captions.length === 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-border-strong/85 bg-surface/95 px-5 py-5 shadow-[0_4px_18px_-6px_rgba(33,24,47,0.05)] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <span
              aria-hidden="true"
              className="font-editorial text-3xl leading-none text-lavender select-none"
            >
              &ldquo;
            </span>
            <div>
              <p className="font-display text-xs font-semibold text-ink sm:text-sm">
                Your caption sheet starts here
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Place a photo on the canvas, set your direction, and generate
                tailored captions.
              </p>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex flex-wrap items-center gap-1.5"
          >
            {['Aesthetic', 'Malayalam', 'Manglish', 'Funny'].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-bg/80 px-2.5 py-0.5 text-[11px] font-medium text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Results List */}
      {!isLoading && !error && captions.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border-strong/75 bg-surface shadow-[0_6px_24px_-6px_rgba(33,24,47,0.07),0_1px_3px_rgba(33,24,47,0.04)]">
          <ul className="divide-y divide-border">
            {captions.map((caption, index) => (
              <CaptionItem key={caption.id} caption={caption} index={index} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

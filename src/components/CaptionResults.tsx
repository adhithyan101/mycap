import { AlertCircle, Check, Copy, RefreshCw } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import type { GeneratedCaption } from '../types/caption';
import { copyTextToClipboard } from '../utils/clipboard';
import { CaptionItem } from './CaptionItem';

interface CaptionResultsProps {
  sectionRef?: RefObject<HTMLElement | null>;
  captions: GeneratedCaption[];
  isLoading: boolean;
  error: string | null;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

export function CaptionResults({
  sectionRef,
  captions,
  isLoading,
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
      className="mt-8 scroll-mt-4 border-t border-border pt-7"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-lg font-bold tracking-tight text-accent">
            Results
          </h2>
          {captions.length > 0 && !isLoading && (
            <span className="rounded-md bg-selected px-2 py-0.5 text-[11px] font-medium tabular-nums text-accent">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:border-lavender hover:bg-selected/50 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  copiedAll
                    ? 'border-lavender bg-selected text-accent'
                    : 'border-border bg-surface text-ink hover:border-lavender hover:bg-selected/50 hover:text-accent',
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
          className="overflow-hidden rounded-xl border border-border bg-surface"
          role="status"
        >
          <span className="sr-only">Generating captions...</span>
          <ul className="divide-y divide-border">
            {Array.from({ length: 4 }).map((_, idx) => (
              <li key={idx} className="px-4 py-3.5 sm:px-5">
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-3 w-5 animate-pulse rounded bg-selected" />
                  <div className="h-4 w-20 animate-pulse rounded-md bg-bg ring-1 ring-border" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-selected/75" />
                  <div className="h-4 w-2/5 animate-pulse rounded bg-selected/50" />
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
          className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50/70 p-4 sm:flex-row sm:items-center sm:px-5"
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
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-surface px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </button>
          )}
        </div>
      )}

      {/* Compact Empty State */}
      {!isLoading && !error && captions.length === 0 && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-dashed border-border bg-surface/85 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-lavender"
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-ink">
              Ready when you are
            </p>
            <span className="hidden text-xs text-muted sm:inline">
              — upload a photo and click &ldquo;Generate captions&rdquo; to
              get tailored AI captions.
            </span>
          </div>
          <p className="text-xs text-muted sm:hidden">
            Upload a photo and click &ldquo;Generate captions&rdquo; to get
            tailored AI captions.
          </p>
        </div>
      )}

      {/* Results List */}
      {!isLoading && !error && captions.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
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

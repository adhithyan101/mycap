import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GeneratedCaption } from '../types/caption';
import { copyTextToClipboard } from '../utils/clipboard';

interface CaptionItemProps {
  caption: GeneratedCaption;
  index: number;
}

export function CaptionItem({ caption, index }: CaptionItemProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(caption.text);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <li
      style={{ animationDelay: `${Math.min(index * 45, 450)}ms` }}
      className="animate-caption-in group flex flex-col gap-3 border-l-2 border-l-transparent px-4 py-4 transition-colors duration-150 hover:border-l-lavender hover:bg-selected/20 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-6 sm:py-4.5"
    >
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-[11px] font-semibold tabular-nums text-muted/80">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-border-strong" aria-hidden="true">
            ·
          </span>
          <span className="inline-block rounded-full bg-bg px-2.5 py-0.5 text-[11px] font-medium text-accent-secondary ring-1 ring-border">
            {caption.style}
          </span>
        </div>

        <p className="whitespace-pre-line text-[15.5px] leading-[1.65] text-ink sm:text-base">
          {caption.text}
        </p>
      </div>

      <div className="flex shrink-0 items-center sm:pt-1">
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? 'Caption copied' : 'Copy caption'}
          className={[
            'inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            copied
              ? 'animate-copy-pop border-lavender bg-selected text-accent'
              : 'border-border bg-surface text-muted hover:border-lavender hover:bg-selected/55 hover:text-accent',
          ].join(' ')}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </li>
  );
}

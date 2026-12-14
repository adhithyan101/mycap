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
    <li className="group flex flex-col gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-selected/20 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="text-[11px] font-medium tabular-nums text-muted">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-border-strong" aria-hidden="true">
            /
          </span>
          <span className="inline-block rounded-md bg-bg px-2 py-0.5 text-[11px] font-medium text-accent-secondary ring-1 ring-border">
            {caption.style}
          </span>
        </div>

        <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">
          {caption.text}
        </p>
      </div>

      <div className="flex shrink-0 items-center sm:pt-0.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? 'Caption copied' : 'Copy caption'}
          className={[
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            copied
              ? 'border-lavender bg-selected text-accent'
              : 'border-border bg-surface text-muted hover:border-lavender hover:bg-selected/50 hover:text-accent',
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

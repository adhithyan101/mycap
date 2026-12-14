import { CAPTION_STYLES } from '../constants/captionOptions';
import type { CaptionStyle } from '../types/caption';

interface StyleSelectorProps {
  selectedStyles: CaptionStyle[];
  onToggleStyle: (style: CaptionStyle) => void;
  onClearStyles: () => void;
  error?: string;
}

export function StyleSelector({
  selectedStyles,
  onToggleStyle,
  onClearStyles,
  error,
}: StyleSelectorProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-ink">
          Caption styles
          <span className="ml-1.5 font-normal text-muted">
            ({selectedStyles.length} selected)
          </span>
        </span>

        {selectedStyles.length > 0 && (
          <button
            type="button"
            onClick={onClearStyles}
            className="rounded px-1.5 py-0.5 text-xs font-medium text-accent-secondary transition-colors hover:bg-selected/70 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Clear
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Caption styles"
        className="flex flex-wrap gap-1.5"
      >
        {CAPTION_STYLES.map((style) => {
          const isSelected = selectedStyles.includes(style);
          return (
            <button
              key={style}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleStyle(style)}
              className={[
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                isSelected
                  ? 'border-lavender bg-selected text-accent'
                  : 'border-border bg-surface text-ink hover:border-border-strong hover:bg-bg/80',
              ].join(' ')}
            >
              {style}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

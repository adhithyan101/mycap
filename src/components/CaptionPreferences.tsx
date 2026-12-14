import { Loader2 } from 'lucide-react';
import {
  CAPTION_COUNTS,
  CAPTION_LANGUAGES,
  CAPTION_LENGTHS,
  MAX_CUSTOM_INSTRUCTIONS_LENGTH,
} from '../constants/captionOptions';
import type {
  CaptionMode,
  CaptionPreferencesState,
  CaptionStyle,
  StyleCombination,
  ValidationErrors,
} from '../types/caption';
import { StyleSelector } from './StyleSelector';

interface CaptionPreferencesProps {
  preferences: CaptionPreferencesState;
  errors: ValidationErrors;
  canGenerate: boolean;
  isGenerating: boolean;
  loadingMessage: string;
  onChange: (next: CaptionPreferencesState) => void;
  onSubmit: () => void;
}

export function CaptionPreferences({
  preferences,
  errors,
  canGenerate,
  isGenerating,
  loadingMessage,
  onChange,
  onSubmit,
}: CaptionPreferencesProps) {
  const update = <K extends keyof CaptionPreferencesState>(
    key: K,
    value: CaptionPreferencesState[K],
  ) => {
    onChange({ ...preferences, [key]: value });
  };

  const handleModeChange = (mode: CaptionMode) => {
    update('mode', mode);
  };

  const handleToggleStyle = (style: CaptionStyle) => {
    const exists = preferences.styles.includes(style);
    const nextStyles = exists
      ? preferences.styles.filter((s) => s !== style)
      : [...preferences.styles, style];
    update('styles', nextStyles);
  };

  const handleCombinationChange = (combination: StyleCombination) => {
    update('styleCombination', combination);
  };

  const showStyleCombination =
    preferences.mode === 'custom' && preferences.styles.length > 1;

  const instructionsLength = preferences.customInstructions.length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
      className="flex h-full flex-col"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-[0.09em] text-muted uppercase">
          Studio Direction
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-4 rounded-2xl border border-border-strong/75 bg-surface p-4 shadow-[0_6px_24px_-6px_rgba(33,24,47,0.07),0_1px_3px_rgba(33,24,47,0.04)] sm:p-5">
        <div className="space-y-4">
          {/* Caption Mode */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-ink">
              Caption mode
            </span>
            <div
              role="radiogroup"
              aria-label="Caption mode"
              className="grid grid-cols-2 gap-2"
            >
              {(
                [
                  {
                    value: 'auto',
                    title: 'Auto',
                    description: 'Matches styles to your photo',
                  },
                  {
                    value: 'custom',
                    title: 'Custom',
                    description: 'Choose your own styles',
                  },
                ] as const
              ).map((option) => {
                const active = preferences.mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleModeChange(option.value)}
                    className={[
                      'rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      active
                        ? 'border-lavender bg-selected'
                        : 'border-border bg-surface hover:border-border-strong hover:bg-bg/70',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={[
                          'font-display text-xs font-bold',
                          active ? 'text-accent' : 'text-ink',
                        ].join(' ')}
                      >
                        {option.title}
                      </span>
                      <span
                        className={[
                          'h-2 w-2 rounded-full transition-transform duration-150',
                          active
                            ? 'scale-110 bg-accent'
                            : 'bg-border-strong',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </div>
                    <p
                      className={[
                        'mt-0.5 text-[11px]',
                        active ? 'text-accent/80' : 'text-muted',
                      ].join(' ')}
                    >
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caption Styles (Custom mode) */}
          {preferences.mode === 'custom' && (
            <div className="animate-fade-scale space-y-3.5 border-t border-border/80 pt-3.5">
              <StyleSelector
                selectedStyles={preferences.styles}
                onToggleStyle={handleToggleStyle}
                onClearStyles={() => update('styles', [])}
                error={errors.styles}
              />

              {showStyleCombination && (
                <div className="animate-fade-scale">
                  <span className="mb-1.5 block text-xs font-medium text-ink">
                    Style combination
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Style combination"
                    className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                  >
                    {(
                      [
                        {
                          value: 'separate',
                          label: 'Mixed',
                          hint: 'Separate captions across styles',
                        },
                        {
                          value: 'blended',
                          label: 'Blended',
                          hint: 'Combine selected styles naturally',
                        },
                      ] as const
                    ).map((item) => {
                      const active = preferences.styleCombination === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleCombinationChange(item.value)}
                          className={[
                            'rounded-xl border px-3 py-2 text-left transition-all duration-150 active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            active
                              ? 'border-lavender bg-selected'
                              : 'border-border bg-surface hover:border-border-strong hover:bg-bg/70',
                          ].join(' ')}
                        >
                          <div
                            className={[
                              'text-xs font-semibold',
                              active ? 'text-accent' : 'text-ink',
                            ].join(' ')}
                          >
                            {item.label}
                          </div>
                          <div
                            className={[
                              'mt-0.5 text-[11px]',
                              active ? 'text-accent/80' : 'text-muted',
                            ].join(' ')}
                          >
                            {item.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Language & Length */}
          <div className="grid grid-cols-1 gap-3.5 border-t border-border/80 pt-3.5 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-ink">
                Language
              </span>
              <div
                role="radiogroup"
                aria-label="Language"
                className="grid grid-cols-3 rounded-xl border border-border bg-bg/90 p-1"
              >
                {CAPTION_LANGUAGES.map((lang) => {
                  const active = preferences.language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update('language', lang)}
                      className={[
                        'min-h-[32px] rounded-lg px-2 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        active
                          ? 'bg-selected text-accent shadow-[0_1px_2px_rgba(75,46,131,0.08)] ring-1 ring-lavender/80'
                          : 'text-muted hover:text-ink',
                      ].join(' ')}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-ink">
                Caption length
              </span>
              <div
                role="radiogroup"
                aria-label="Caption length"
                className="grid grid-cols-3 rounded-xl border border-border bg-bg/90 p-1"
              >
                {CAPTION_LENGTHS.map((item) => {
                  const active = preferences.length === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      title={item.hint}
                      onClick={() => update('length', item.value)}
                      className={[
                        'min-h-[32px] rounded-lg px-2 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        active
                          ? 'bg-selected text-accent shadow-[0_1px_2px_rgba(75,46,131,0.08)] ring-1 ring-lavender/80'
                          : 'text-muted hover:text-ink',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Number of captions & Toggles */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-6">
              <span className="mb-1.5 block text-xs font-medium text-ink">
                Number of captions
              </span>
              <div
                role="radiogroup"
                aria-label="Number of captions"
                className="grid grid-cols-4 gap-1.5"
              >
                {CAPTION_COUNTS.map((count) => {
                  const active = preferences.count === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update('count', count)}
                      className={[
                        'min-h-[36px] rounded-xl border py-1.5 text-xs font-medium tabular-nums transition-all duration-150 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        active
                          ? 'border-lavender bg-selected text-accent'
                          : 'border-border bg-surface text-ink hover:border-border-strong hover:bg-bg/70',
                      ].join(' ')}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-[36px] items-center justify-between gap-4 rounded-xl border border-border bg-bg/60 px-3.5 py-1.5 sm:col-span-6">
              <ToggleRow
                id="toggle-emojis"
                label="Emojis"
                checked={preferences.includeEmojis}
                onToggle={() =>
                  update('includeEmojis', !preferences.includeEmojis)
                }
              />
              <span className="h-4 w-px bg-border" aria-hidden="true" />
              <ToggleRow
                id="toggle-hashtags"
                label="Hashtags"
                checked={preferences.includeHashtags}
                onToggle={() =>
                  update('includeHashtags', !preferences.includeHashtags)
                }
              />
            </div>
          </div>

          {/* Custom Instructions */}
          <div className="border-t border-border/80 pt-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="custom-instructions"
                className="text-xs font-medium text-ink"
              >
                Custom instructions
                <span className="ml-1 font-normal text-muted">(optional)</span>
              </label>
              <span
                className={[
                  'text-[11px] tabular-nums',
                  instructionsLength > MAX_CUSTOM_INSTRUCTIONS_LENGTH
                    ? 'text-red-600'
                    : 'text-muted',
                ].join(' ')}
              >
                {instructionsLength}/{MAX_CUSTOM_INSTRUCTIONS_LENGTH}
              </span>
            </div>

            <textarea
              id="custom-instructions"
              rows={2}
              value={preferences.customInstructions}
              onChange={(e) => update('customInstructions', e.target.value)}
              placeholder="Add context, tone, or details to emphasize..."
              aria-invalid={Boolean(errors.customInstructions)}
              aria-describedby={
                errors.customInstructions
                  ? 'custom-instructions-error'
                  : undefined
              }
              className={[
                'w-full resize-none rounded-xl border bg-bg/55 px-3.5 py-2.5 text-xs leading-relaxed text-ink placeholder:text-muted/70 transition-colors focus:bg-surface focus:outline-none focus:ring-2 focus:ring-lavender/50',
                errors.customInstructions
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-border focus:border-accent-secondary',
              ].join(' ')}
            />

            {errors.customInstructions && (
              <p
                id="custom-instructions-error"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.customInstructions}
              </p>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={!canGenerate || isGenerating}
            className={[
              'font-display inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-[-0.01em] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              !canGenerate && !isGenerating
                ? 'cursor-not-allowed bg-selected text-muted'
                : 'bg-accent text-white hover:-translate-y-px hover:bg-accent-hover hover:shadow-[0_6px_18px_rgba(75,46,131,0.20)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-85',
            ].join(' ')}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{loadingMessage}</span>
              </>
            ) : (
              <span>Generate captions</span>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

interface ToggleRowProps {
  id: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ id, label, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="flex flex-1 items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="cursor-pointer text-xs font-medium text-ink"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={[
          'relative inline-flex h-[20px] w-9 shrink-0 items-center rounded-full border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1',
          checked
            ? 'border-accent bg-accent'
            : 'border-border-strong bg-selected',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-2xs transition-transform duration-150',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

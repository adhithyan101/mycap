import type {
  CaptionCount,
  CaptionLanguage,
  CaptionLength,
  CaptionPreferencesState,
  CaptionStyle,
} from '../types/caption';

export const CAPTION_STYLES: readonly CaptionStyle[] = [
  'Aesthetic',
  'Minimal',
  'Funny',
  'Attitude',
  'Poetic',
  'Cinematic',
  'Romantic',
  'Emotional',
  'Sarcastic',
  'Motivational',
  'Philosophical',
  'Professional',
] as const;

export const CAPTION_LANGUAGES: readonly CaptionLanguage[] = [
  'English',
  'Malayalam',
  'Manglish',
] as const;

export const CAPTION_LENGTHS: readonly {
  value: CaptionLength;
  label: string;
  hint: string;
}[] = [
  { value: 'Short', label: 'Short', hint: '2–7 words' },
  { value: 'Medium', label: 'Medium', hint: '8–20 words' },
  { value: 'Long', label: 'Long', hint: '21–40 words' },
] as const;

export const CAPTION_COUNTS: readonly CaptionCount[] = [5, 10, 15, 20] as const;

export const MAX_CUSTOM_INSTRUCTIONS_LENGTH = 300;

export const DEFAULT_PREFERENCES: CaptionPreferencesState = {
  mode: 'auto',
  styles: ['Aesthetic', 'Minimal'],
  styleCombination: 'separate',
  language: 'English',
  length: 'Medium',
  count: 5,
  includeEmojis: false,
  includeHashtags: false,
  customInstructions: '',
};

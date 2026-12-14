export type CaptionMode = 'auto' | 'custom';

export type CaptionStyle =
  | 'Aesthetic'
  | 'Minimal'
  | 'Funny'
  | 'Attitude'
  | 'Poetic'
  | 'Cinematic'
  | 'Romantic'
  | 'Emotional'
  | 'Sarcastic'
  | 'Motivational'
  | 'Philosophical'
  | 'Professional';

export type StyleCombination = 'separate' | 'blended';

export type CaptionLanguage = 'English' | 'Malayalam' | 'Manglish';

export type CaptionLength = 'Short' | 'Medium' | 'Long';

export type CaptionCount = 5 | 10 | 15 | 20;

export interface CaptionPreferencesState {
  mode: CaptionMode;
  styles: CaptionStyle[];
  styleCombination: StyleCombination;
  language: CaptionLanguage;
  length: CaptionLength;
  count: CaptionCount;
  includeEmojis: boolean;
  includeHashtags: boolean;
  customInstructions: string;
}

export interface UploadedImage {
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  width?: number;
  height?: number;
}

export interface GeneratedCaption {
  id: number;
  text: string;
  style: string;
}

export interface GenerateCaptionsRequest {
  image: File;
  preferences: CaptionPreferencesState;
}

export interface GenerateCaptionsResponse {
  captions: GeneratedCaption[];
}

export interface ValidationErrors {
  image?: string;
  styles?: string;
  customInstructions?: string;
}

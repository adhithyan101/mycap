export const MAX_REQUEST_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_DECODED_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_CUSTOM_INSTRUCTIONS_LENGTH = 300;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_CAPTION_STYLES = [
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

export const ALLOWED_LANGUAGES = ['English', 'Malayalam', 'Manglish'] as const;
export const ALLOWED_LENGTHS = ['Short', 'Medium', 'Long'] as const;
export const ALLOWED_COUNTS = [5, 10, 15, 20] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
export type CaptionStyle = (typeof ALLOWED_CAPTION_STYLES)[number];
export type CaptionLanguage = (typeof ALLOWED_LANGUAGES)[number];
export type CaptionLength = (typeof ALLOWED_LENGTHS)[number];
export type CaptionCount = (typeof ALLOWED_COUNTS)[number];
export type CaptionMode = 'auto' | 'custom';
export type StyleCombination = 'separate' | 'blended';

export interface ValidatedPreferences {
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

export interface ValidatedGeneratePayload {
  image: {
    mimeType: AllowedImageMimeType;
    data: string;
  };
  preferences: ValidatedPreferences;
}

export class RequestValidationError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'RequestValidationError';
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function matchesImageSignature(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType,
): boolean {
  if (bytes.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return riff && webp;
  }

  return false;
}

export function validateGeneratePayload(
  rawBody: unknown,
): ValidatedGeneratePayload {
  if (!isRecord(rawBody)) {
    throw new RequestValidationError('Request body must be a JSON object.');
  }

  const rawImage = rawBody.image;
  if (!isRecord(rawImage)) {
    throw new RequestValidationError('An image payload is required.');
  }

  const mimeType = rawImage.mimeType;
  if (
    typeof mimeType !== 'string' ||
    !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)
  ) {
    throw new RequestValidationError(
      'Unsupported image format. Please upload a JPG, JPEG, PNG, or WebP image.',
    );
  }

  const rawData = rawImage.data;
  if (typeof rawData !== 'string' || rawData.trim().length === 0) {
    throw new RequestValidationError('Image data is missing or empty.');
  }

  const cleanedBase64 = rawData.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanedBase64)) {
    throw new RequestValidationError('Image data is not valid base64.');
  }

  const buffer = Buffer.from(cleanedBase64, 'base64');
  if (buffer.byteLength === 0) {
    throw new RequestValidationError('The uploaded image file is empty.');
  }

  if (buffer.byteLength > MAX_DECODED_IMAGE_BYTES) {
    throw new RequestValidationError(
      'Image exceeds the maximum processed size limit. Please upload a smaller image.',
      413,
    );
  }

  const validMime = mimeType as AllowedImageMimeType;
  if (!matchesImageSignature(buffer, validMime)) {
    throw new RequestValidationError(
      'The uploaded file does not appear to be a valid JPG, PNG, or WebP image.',
    );
  }

  const rawPrefs = rawBody.preferences;
  if (!isRecord(rawPrefs)) {
    throw new RequestValidationError('Caption preferences are required.');
  }

  const mode = rawPrefs.mode;
  if (mode !== 'auto' && mode !== 'custom') {
    throw new RequestValidationError('Caption mode must be Auto or Custom.');
  }

  if (!Array.isArray(rawPrefs.styles)) {
    throw new RequestValidationError('Caption styles must be provided as a list.');
  }

  const uniqueStyles: CaptionStyle[] = [];
  for (const item of rawPrefs.styles) {
    if (
      typeof item !== 'string' ||
      !(ALLOWED_CAPTION_STYLES as readonly string[]).includes(item)
    ) {
      throw new RequestValidationError('One or more selected caption styles are invalid.');
    }
    const typedStyle = item as CaptionStyle;
    if (!uniqueStyles.includes(typedStyle)) {
      uniqueStyles.push(typedStyle);
    }
  }

  if (mode === 'custom' && uniqueStyles.length === 0) {
    throw new RequestValidationError(
      'Select at least one caption style when using Custom mode.',
    );
  }

  const rawCombination = rawPrefs.styleCombination;
  const styleCombination: StyleCombination =
    rawCombination === 'blended' ? 'blended' : 'separate';
  if (
    rawCombination !== undefined &&
    rawCombination !== 'separate' &&
    rawCombination !== 'blended'
  ) {
    throw new RequestValidationError('Invalid style combination option.');
  }

  const language = rawPrefs.language;
  if (
    typeof language !== 'string' ||
    !(ALLOWED_LANGUAGES as readonly string[]).includes(language)
  ) {
    throw new RequestValidationError(
      'Language must be English, Malayalam, or Manglish.',
    );
  }

  const length = rawPrefs.length;
  if (
    typeof length !== 'string' ||
    !(ALLOWED_LENGTHS as readonly string[]).includes(length)
  ) {
    throw new RequestValidationError(
      'Caption length must be Short, Medium, or Long.',
    );
  }

  const count = rawPrefs.count;
  if (
    typeof count !== 'number' ||
    !(ALLOWED_COUNTS as readonly number[]).includes(count)
  ) {
    throw new RequestValidationError(
      'Number of captions must be 5, 10, 15, or 20.',
    );
  }

  if (
    typeof rawPrefs.includeEmojis !== 'boolean' ||
    typeof rawPrefs.includeHashtags !== 'boolean'
  ) {
    throw new RequestValidationError(
      'Emoji and hashtag options must be boolean values.',
    );
  }

  const rawInstructions = rawPrefs.customInstructions ?? '';
  if (typeof rawInstructions !== 'string') {
    throw new RequestValidationError('Custom instructions must be text.');
  }

  const trimmedInstructions = rawInstructions.trim();
  if (trimmedInstructions.length > MAX_CUSTOM_INSTRUCTIONS_LENGTH) {
    throw new RequestValidationError(
      `Custom instructions must be ${MAX_CUSTOM_INSTRUCTIONS_LENGTH} characters or fewer.`,
    );
  }

  return {
    image: {
      mimeType: validMime,
      data: cleanedBase64,
    },
    preferences: {
      mode,
      styles: uniqueStyles,
      styleCombination,
      language: language as CaptionLanguage,
      length: length as CaptionLength,
      count: count as CaptionCount,
      includeEmojis: rawPrefs.includeEmojis,
      includeHashtags: rawPrefs.includeHashtags,
      customInstructions: trimmedInstructions,
    },
  };
}

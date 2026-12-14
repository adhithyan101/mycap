import { MAX_CUSTOM_INSTRUCTIONS_LENGTH } from '../constants/captionOptions';
import type {
  CaptionPreferencesState,
  UploadedImage,
  ValidationErrors,
} from '../types/caption';

export function validateCaptionRequest(
  image: UploadedImage | null,
  preferences: CaptionPreferencesState,
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!image) {
    errors.image = 'Upload a photo first so we can generate captions for it.';
  }

  if (preferences.mode === 'custom' && preferences.styles.length === 0) {
    errors.styles = 'Select at least one style, or switch to Auto mode.';
  }

  if (preferences.customInstructions.trim().length > MAX_CUSTOM_INSTRUCTIONS_LENGTH) {
    errors.customInstructions = `Custom instructions must be ${MAX_CUSTOM_INSTRUCTIONS_LENGTH} characters or fewer.`;
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

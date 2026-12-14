import type { UploadedImage } from '../types/caption';

export const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const ACCEPTED_IMAGE_INPUT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

function hasSupportedExtension(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return ACCEPTED_IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function validateImageFile(file: File | null | undefined): ImageValidationResult {
  if (!file) {
    return { valid: false, error: 'Please select an image file to upload.' };
  }

  const isSupportedMime = (ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(
    file.type.toLowerCase(),
  );
  const isSupportedExt = hasSupportedExtension(file.name);

  if (!isSupportedMime && !isSupportedExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty. Please choose a valid image.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image exceeds the 10 MB limit (${formatFileSize(file.size)}). Please choose a smaller file.`,
    };
  }

  return { valid: true };
}

export function loadValidatedImage(file: File): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const check = validateImageFile(file);
    if (!check.valid) {
      reject(new Error(check.error));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        file,
        previewUrl,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'image/jpeg',
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      reject(
        new Error(
          'Could not read this image. The file may be corrupted or not a valid image.',
        ),
      );
    };

    img.src = previewUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

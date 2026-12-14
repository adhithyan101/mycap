export const MAX_ENCODED_REQUEST_BYTES = 4 * 1024 * 1024; // 4 MB Vercel ceiling
const TARGET_MAX_IMAGE_BYTES = 2.6 * 1024 * 1024; // ~3.47 MB base64 + JSON < 4 MB
const INITIAL_MAX_DIMENSION = 1600;

export interface PreparedImagePayload {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  data: string; // base64 without data URL prefix
}

function loadHtmlImage(file: File): Promise<{
  image: HTMLImageElement;
  cleanup: () => void;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        image: img,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          'Could not process this image. Please try another JPG, PNG, or WebP file.',
        ),
      );
    };

    img.src = objectUrl;
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Failed to encode the uploaded image.'));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => {
      reject(new Error('Failed to read the uploaded image.'));
    };
    reader.readAsDataURL(blob);
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function normalizeMimeType(
  rawMime: string,
  fileName: string,
): 'image/jpeg' | 'image/png' | 'image/webp' {
  const lower = rawMime.toLowerCase();
  if (lower === 'image/png') return 'image/png';
  if (lower === 'image/webp') return 'image/webp';
  if (lower === 'image/jpeg' || lower === 'image/jpg') return 'image/jpeg';

  const ext = fileName.toLowerCase();
  if (ext.endsWith('.png')) return 'image/png';
  if (ext.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

/**
 * Validates, resizes, and compresses an uploaded image when needed while
 * preserving its original aspect ratio and sufficient visual detail for Gemini.
 */
export async function prepareImageForUpload(
  file: File,
): Promise<PreparedImagePayload> {
  const originalMime = normalizeMimeType(file.type, file.name);
  const { image, cleanup } = await loadHtmlImage(file);

  try {
    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (!width || !height) {
      throw new Error('The selected image has invalid dimensions.');
    }

    const longestEdge = Math.max(width, height);
    const needsResize = longestEdge > INITIAL_MAX_DIMENSION;
    const needsCompression = file.size > TARGET_MAX_IMAGE_BYTES;

    // Small, reasonably sized images can be sent directly without re-encoding
    if (!needsResize && !needsCompression) {
      const data = await blobToBase64(file);
      return { mimeType: originalMime, data };
    }

    const preferredOutputMime: 'image/webp' | 'image/jpeg' =
      originalMime === 'image/jpeg' ? 'image/jpeg' : 'image/webp';

    const dimensionSteps = [INITIAL_MAX_DIMENSION, 1280, 1024, 800];
    const qualitySteps = [0.86, 0.76, 0.66, 0.56];

    for (const maxDim of dimensionSteps) {
      const scale = Math.min(1, maxDim / longestEdge);
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser canvas is unavailable for image processing.');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

      for (const quality of qualitySteps) {
        let blob = await canvasToBlob(canvas, preferredOutputMime, quality);
        let outputMime: 'image/webp' | 'image/jpeg' = preferredOutputMime;

        if (!blob && preferredOutputMime === 'image/webp') {
          blob = await canvasToBlob(canvas, 'image/jpeg', quality);
          outputMime = 'image/jpeg';
        }

        if (!blob) continue;

        if (blob.size <= TARGET_MAX_IMAGE_BYTES) {
          const data = await blobToBase64(blob);
          return { mimeType: outputMime, data };
        }
      }
    }

    throw new Error(
      'This image could not be compressed under the 4 MB request limit. Please choose a smaller image.',
    );
  } finally {
    cleanup();
  }
}

export function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

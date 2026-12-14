import type {
  GenerateCaptionsRequest,
  GenerateCaptionsResponse,
  GeneratedCaption,
} from '../types/caption';
import {
  MAX_ENCODED_REQUEST_BYTES,
  getUtf8ByteLength,
  prepareImageForUpload,
} from '../utils/imageProcessing';

export const GENERATE_API_ENDPOINT = '/api/generate';
const CLIENT_REQUEST_TIMEOUT_MS = 65_000;

export interface GenerateCaptionsOptions {
  signal?: AbortSignal;
}

function validateApiResponse(payload: unknown): GeneratedCaption[] {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('captions' in payload) ||
    !Array.isArray((payload as { captions: unknown }).captions)
  ) {
    throw new Error(
      'Received an unexpected response from the caption server. Please try again.',
    );
  }

  const rawCaptions = (payload as { captions: unknown[] }).captions;
  const validated: GeneratedCaption[] = [];
  const seen = new Set<string>();

  for (const item of rawCaptions) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    const text = typeof record.text === 'string' ? record.text.trim() : '';
    const style = typeof record.style === 'string' ? record.style.trim() : '';
    const id =
      typeof record.id === 'number' && Number.isFinite(record.id)
        ? record.id
        : validated.length + 1;

    if (!text) continue;
    const key = text.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) continue;
    seen.add(key);

    validated.push({
      id,
      text,
      style: style || 'Caption',
    });
  }

  if (validated.length === 0) {
    throw new Error(
      'No captions were returned for this image. Please try again.',
    );
  }

  return validated;
}

export async function generateCaptions(
  request: GenerateCaptionsRequest,
  options: GenerateCaptionsOptions = {},
): Promise<GenerateCaptionsResponse> {
  if (options.signal?.aborted) {
    throw new DOMException('Caption generation was cancelled.', 'AbortError');
  }

  const preparedImage = await prepareImageForUpload(request.image);

  const serializedBody = JSON.stringify({
    image: preparedImage,
    preferences: {
      ...request.preferences,
      customInstructions: request.preferences.customInstructions.trim(),
    },
  });

  if (getUtf8ByteLength(serializedBody) >= MAX_ENCODED_REQUEST_BYTES) {
    throw new Error(
      'The prepared request exceeds the 4 MB upload limit. Please try a smaller photo.',
    );
  }

  const timeoutController = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => {
    timeoutController.abort();
  };

  options.signal?.addEventListener('abort', onCallerAbort, { once: true });

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, CLIENT_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GENERATE_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: serializedBody,
      signal: timeoutController.signal,
    });

    const contentType = response.headers.get('content-type') ?? '';
    let parsedBody: unknown = null;

    if (contentType.toLowerCase().includes('application/json')) {
      try {
        parsedBody = (await response.json()) as unknown;
      } catch {
        parsedBody = null;
      }
    }

    if (!response.ok) {
      const serverError =
        typeof parsedBody === 'object' &&
        parsedBody !== null &&
        'error' in parsedBody &&
        typeof (parsedBody as { error: unknown }).error === 'string'
          ? (parsedBody as { error: string }).error
          : null;

      if (serverError) {
        throw new Error(serverError);
      }

      if (response.status === 413) {
        throw new Error(
          'The uploaded image is too large. Please try a smaller photo.',
        );
      }

      if (response.status === 429) {
        throw new Error(
          'Rate limit reached. Please wait a moment and try again.',
        );
      }

      throw new Error(
        'Could not generate captions right now. Please try again shortly.',
      );
    }

    const captions = validateApiResponse(parsedBody);
    return { captions };
  } catch (error) {
    if (options.signal?.aborted) {
      throw new DOMException('Caption generation was cancelled.', 'AbortError');
    }

    if (timedOut) {
      throw new Error(
        'Caption generation timed out. Please check your connection and try again.',
      );
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Network error while contacting the caption server. Please check your internet connection and try again.',
      );
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error('An unexpected error occurred while generating captions.');
  } finally {
    window.clearTimeout(timeoutId);
    options.signal?.removeEventListener('abort', onCallerAbort);
  }
}

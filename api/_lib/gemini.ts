import {
  ApiError,
  FinishReason,
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type ThinkingConfig,
} from '@google/genai';
import { buildCaptionPrompt, buildCaptionSystemInstruction } from './prompt.js';
import type { ValidatedGeneratePayload } from './validation.js';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-lite';
const GEMINI_TIMEOUT_MS = 60_000;

export interface CaptionResultItem {
  id: number;
  text: string;
  style: string;
}

export class GeminiServiceError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = 'GeminiServiceError';
    this.status = status;
  }
}

const BLOCKED_FINISH_REASONS = new Set<string>([
  FinishReason.SAFETY,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.BLOCKLIST,
  FinishReason.SPII,
  FinishReason.IMAGE_SAFETY,
  FinishReason.IMAGE_PROHIBITED_CONTENT,
]);

function normalizeModelName(rawModel: string | undefined): string {
  const candidate = rawModel?.trim();
  if (!candidate) return DEFAULT_GEMINI_MODEL;
  if (!/^[a-zA-Z0-9._-]+$/.test(candidate)) {
    throw new GeminiServiceError(
      'The configured Gemini model identifier is invalid.',
      500,
    );
  }
  return candidate;
}

function getThinkingConfig(model: string): ThinkingConfig | undefined {
  const lower = model.toLowerCase();
  if (lower.startsWith('gemini-3')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  if (lower.startsWith('gemini-2.5')) {
    return { thinkingBudget: 0 };
  }
  return undefined;
}

function isPlaceholderApiKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === 'your_gemini_api_key_here' ||
    lower === 'your_api_key_here' ||
    lower.includes('placeholder')
  );
}

function normalizeAndValidateCaptions(
  rawText: string | undefined,
  requestedCount: number,
): CaptionResultItem[] {
  if (!rawText || rawText.trim().length === 0) {
    throw new GeminiServiceError(
      'The AI service returned an empty response. Please try again.',
      502,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new GeminiServiceError(
      'Received an unreadable response from the AI service. Please try again.',
      502,
    );
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('captions' in parsed) ||
    !Array.isArray((parsed as { captions: unknown }).captions)
  ) {
    throw new GeminiServiceError(
      'Received an unexpected response format from the AI service. Please try again.',
      502,
    );
  }

  const rawItems = (parsed as { captions: unknown[] }).captions;
  const seenNormalized = new Set<string>();
  const validated: CaptionResultItem[] = [];

  for (const item of rawItems) {
    if (typeof item !== 'object' || item === null) continue;

    const record = item as Record<string, unknown>;
    const rawCaptionText =
      typeof record.text === 'string' ? record.text.trim() : '';
    const rawStyle =
      typeof record.style === 'string' ? record.style.trim() : '';

    if (!rawCaptionText) continue;

    const dedupeKey = rawCaptionText.toLowerCase().replace(/\s+/g, ' ');
    if (seenNormalized.has(dedupeKey)) continue;
    seenNormalized.add(dedupeKey);

    validated.push({
      id: validated.length + 1,
      text: rawCaptionText,
      style: rawStyle || 'Caption',
    });

    if (validated.length >= requestedCount) break;
  }

  if (validated.length === 0) {
    throw new GeminiServiceError(
      'No valid captions were returned by the AI service. Please try again.',
      502,
    );
  }

  return validated;
}

function mapGeminiError(error: unknown, wasTimedOut: boolean): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  if (wasTimedOut) {
    return new GeminiServiceError(
      'Caption generation took too long and timed out. Please try again.',
      504,
    );
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new GeminiServiceError('Caption generation was cancelled.', 499);
  }

  if (error instanceof ApiError) {
    const msg = error.message.toLowerCase();

    if (
      error.status === 401 ||
      error.status === 403 ||
      msg.includes('api key') ||
      msg.includes('permission denied')
    ) {
      return new GeminiServiceError(
        'The AI service API key is invalid or unauthorized. Please verify your server GEMINI_API_KEY.',
        503,
      );
    }

    if (
      error.status === 404 ||
      (error.status === 400 && msg.includes('model'))
    ) {
      return new GeminiServiceError(
        'The configured Gemini model is unavailable or unsupported. Please check GEMINI_MODEL.',
        502,
      );
    }

    if (
      error.status === 429 ||
      msg.includes('quota') ||
      msg.includes('resource_exhausted') ||
      msg.includes('rate limit')
    ) {
      return new GeminiServiceError(
        'Free-tier AI quota or rate limit was reached. Please wait a moment and try again.',
        429,
      );
    }

    if (error.status === 413 || msg.includes('too large')) {
      return new GeminiServiceError(
        'The uploaded image is too large for processing. Please try a smaller photo.',
        413,
      );
    }

    if (
      error.status === 400 &&
      (msg.includes('image') ||
        msg.includes('mime') ||
        msg.includes('unable to process input'))
    ) {
      return new GeminiServiceError(
        'The uploaded image could not be processed by the AI service. Please try another JPG, PNG, or WebP file.',
        400,
      );
    }

    if (msg.includes('safety') || msg.includes('blocked')) {
      return new GeminiServiceError(
        'Captions could not be generated for this image due to content safety restrictions.',
        422,
      );
    }

    if (
      error.status === 503 ||
      msg.includes('high demand') ||
      msg.includes('unavailable')
    ) {
      return new GeminiServiceError(
        'The AI model is currently experiencing high demand. Please wait a moment and try again.',
        503,
      );
    }

    return new GeminiServiceError(
      'The AI service is temporarily unavailable. Please try again in a moment.',
      502,
    );
  }

  if (error instanceof Error) {
    const lower = error.message.toLowerCase();
    if (
      lower.includes('fetch') ||
      lower.includes('network') ||
      lower.includes('enotfound') ||
      lower.includes('econnrefused')
    ) {
      return new GeminiServiceError(
        'Could not reach the Google Gemini service. Please check your connection and try again.',
        502,
      );
    }
  }

  return new GeminiServiceError(
    'Unable to generate captions right now. Please try again.',
    502,
  );
}

export async function generateCaptionsWithGemini(
  payload: ValidatedGeneratePayload,
  env: Record<string, string | undefined>,
): Promise<{ captions: CaptionResultItem[] }> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey || isPlaceholderApiKey(apiKey)) {
    throw new GeminiServiceError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY to your environment configuration.',
      503,
    );
  }

  const model = normalizeModelName(env.GEMINI_MODEL);
  const thinkingConfig = getThinkingConfig(model);
  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, GEMINI_TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          inlineData: {
            mimeType: payload.image.mimeType,
            data: payload.image.data,
          },
        },
        { text: buildCaptionPrompt(payload.preferences) },
      ],
      config: {
        abortSignal: controller.signal,
        systemInstruction: buildCaptionSystemInstruction(),
        temperature: 0.85,
        ...(thinkingConfig ? { thinkingConfig } : {}),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            captions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {
                    type: Type.INTEGER,
                    description: 'Sequential 1-based caption identifier.',
                  },
                  text: {
                    type: Type.STRING,
                    description: 'The generated social media caption text.',
                  },
                  style: {
                    type: Type.STRING,
                    description: 'The style label for this caption.',
                  },
                },
                required: ['id', 'text', 'style'],
              },
            },
          },
          required: ['captions'],
        },
      },
    });

    if (response.promptFeedback?.blockReason) {
      throw new GeminiServiceError(
        'Captions could not be generated for this request due to content safety restrictions.',
        422,
      );
    }

    const primaryCandidate = response.candidates?.[0];
    if (
      primaryCandidate?.finishReason &&
      BLOCKED_FINISH_REASONS.has(primaryCandidate.finishReason)
    ) {
      throw new GeminiServiceError(
        'Captions could not be generated for this image due to content safety restrictions.',
        422,
      );
    }

    const captions = normalizeAndValidateCaptions(
      response.text,
      payload.preferences.count,
    );

    return { captions };
  } catch (error) {
    throw mapGeminiError(error, timedOut);
  } finally {
    clearTimeout(timer);
  }
}

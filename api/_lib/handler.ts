import { GeminiServiceError, generateCaptionsWithGemini } from './gemini.js';
import { checkGenerationRateLimit, extractClientIp } from './rateLimit.js';
import {
  MAX_REQUEST_BYTES,
  RequestValidationError,
  validateGeneratePayload,
} from './validation.js';

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

async function readJsonBodyWithLimit(request: Request): Promise<unknown> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
      throw new RequestValidationError(
        'Request payload exceeds the 4 MB size limit. Please upload a smaller image.',
        413,
      );
    }
  }

  const rawText = await request.text();
  const actualByteLength = Buffer.byteLength(rawText, 'utf8');
  if (actualByteLength > MAX_REQUEST_BYTES) {
    throw new RequestValidationError(
      'Request payload exceeds the 4 MB size limit. Please upload a smaller image.',
      413,
    );
  }

  if (!rawText.trim()) {
    throw new RequestValidationError('Request body cannot be empty.');
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    throw new RequestValidationError('Request body must be valid JSON.');
  }
}

export async function handleGenerateRequest(
  request: Request,
  env: Record<string, string | undefined>,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(
      { error: 'Method not allowed. Use POST for this endpoint.' },
      405,
      { Allow: 'POST' },
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      { error: 'Unsupported content type. Expected application/json.' },
      415,
    );
  }

  const clientIp = extractClientIp(request);
  const rateLimit = checkGenerationRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return jsonResponse(
      {
        error:
          rateLimit.message ??
          'Too many requests. Please wait briefly and try again.',
      },
      429,
      rateLimit.retryAfterSeconds
        ? { 'Retry-After': String(rateLimit.retryAfterSeconds) }
        : undefined,
    );
  }

  try {
    const rawBody = await readJsonBodyWithLimit(request);
    const validatedPayload = validateGeneratePayload(rawBody);
    const result = await generateCaptionsWithGemini(validatedPayload, env);

    return jsonResponse(result, 200);
  } catch (error) {
    if (error instanceof RequestValidationError) {
      return jsonResponse({ error: error.message }, error.status);
    }
    if (error instanceof GeminiServiceError) {
      return jsonResponse({ error: error.message }, error.status);
    }
    return jsonResponse(
      { error: 'An unexpected server error occurred. Please try again.' },
      500,
    );
  }
}

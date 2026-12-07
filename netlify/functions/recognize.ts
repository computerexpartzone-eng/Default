import { recognizeDocumentWithGemini } from '../../src/server/documentRecognizer.ts';
import { validateRecognizePayload } from '../../src/utils/documentValidation.ts';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

export default async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return jsonResponse(
      {
        error:
          'GEMINI_API_KEY environment variable is missing in Netlify. Add it in Site configuration > Environment variables.',
        code: 'MISSING_API_KEY',
      },
      500,
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const validation = validateRecognizePayload(parsedBody);
  if (!validation.ok) {
    return jsonResponse({ error: validation.error }, validation.status);
  }

  try {
    const result = await recognizeDocumentWithGemini(validation.payload);
    return jsonResponse(result, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gemini Vision recognition failed unexpectedly.';
    return jsonResponse({ error: message }, 502);
  }
};

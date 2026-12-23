import { generatePrompt, readJsonBody, sendJson, type ApiRequestLike, type ApiResponseLike } from './_lib/gemini.js';

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end?.();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { success: false, error: `Method ${req.method || 'UNKNOWN'} not allowed. Use POST.` });
  }

  try {
    const body = await readJsonBody(req);
    const result = await generatePrompt(body);
    return sendJson(res, result.status, result.body);
  } catch (error) {
    console.error('Vercel /api/generate-prompt Error:', error);
    return sendJson(res, 400, {
      success: false,
      error: 'Invalid JSON request body. Please re-upload your image and try again.',
    });
  }
}

import { getHealthPayload, sendJson, type ApiRequestLike, type ApiResponseLike } from './_lib/gemini.js';

export default function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end?.();
  }
  if (req.method && req.method !== 'GET') {
    return sendJson(res, 405, { success: false, error: `Method ${req.method} not allowed` });
  }
  const result = getHealthPayload();
  return sendJson(res, result.status, result.body);
}

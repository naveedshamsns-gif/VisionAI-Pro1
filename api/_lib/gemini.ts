import { GoogleGenAI } from '@google/genai';

export const MODEL_NAME = 'gemini-3.5-flash-lite';
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    generalDescription: { type: 'string' },
    objectsDetection: { type: 'array', items: { type: 'string' } },
    peopleAndSubject: { type: 'string' },
    colorsAndCombination: {
      type: 'object',
      properties: {
        dominantColors: { type: 'array', items: { type: 'string' } },
        description: { type: 'string' },
      },
      required: ['dominantColors', 'description'],
    },
    backgroundAnalysis: { type: 'string' },
    qualityAssessment: {
      type: 'object',
      properties: {
        score: { type: 'integer' },
        clarity: { type: 'string' },
        lighting: { type: 'string' },
        composition: { type: 'string' },
      },
      required: ['score', 'clarity', 'lighting', 'composition'],
    },
    resolutionAndDimensions: { type: 'string' },
    textDetection: { type: 'string' },
    sceneAndEnvironment: { type: 'string' },
    categoryClassification: { type: 'string' },
    detailedObservations: { type: 'array', items: { type: 'string' } },
    improvementSuggestions: { type: 'array', items: { type: 'string' } },
    promptData: {
      type: 'object',
      properties: {
        generatedPrompt: { type: 'string' },
        negativePrompt: { type: 'string' },
        imageStyle: { type: 'string' },
        lightingDescription: { type: 'string' },
        cameraAndComposition: { type: 'string' },
        aspectRatio: { type: 'string' },
      },
      required: [
        'generatedPrompt',
        'negativePrompt',
        'imageStyle',
        'lightingDescription',
        'cameraAndComposition',
        'aspectRatio',
      ],
    },
  },
  required: [
    'generalDescription',
    'objectsDetection',
    'peopleAndSubject',
    'colorsAndCombination',
    'backgroundAnalysis',
    'qualityAssessment',
    'resolutionAndDimensions',
    'textDetection',
    'sceneAndEnvironment',
    'categoryClassification',
    'detailedObservations',
    'improvementSuggestions',
    'promptData',
  ],
};

const PROMPT_SCHEMA = {
  type: 'object',
  properties: {
    generatedPrompt: { type: 'string' },
    negativePrompt: { type: 'string' },
    imageStyle: { type: 'string' },
    lightingDescription: { type: 'string' },
    cameraAndComposition: { type: 'string' },
    aspectRatio: { type: 'string' },
  },
  required: [
    'generatedPrompt',
    'negativePrompt',
    'imageStyle',
    'lightingDescription',
    'cameraAndComposition',
    'aspectRatio',
  ],
};

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

export interface ApiRequestLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, listener: (...args: any[]) => void) => unknown;
}

export interface ApiResponseLike {
  setHeader?: (name: string, value: string) => unknown;
  status: (code: number) => ApiResponseLike;
  json: (body: unknown) => unknown;
  end?: () => unknown;
}

let cachedAi: GoogleGenAI | null = null;
let cachedKey: string | undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!cachedAi || cachedKey !== apiKey) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedKey = apiKey;
  }
  return cachedAi;
}

export async function readJsonBody(req: ApiRequestLike): Promise<Record<string, any> | null> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, any>;
  }
  if (typeof req.body === 'string') {
    return req.body.trim() ? JSON.parse(req.body) : {};
  }
  if (Buffer.isBuffer(req.body)) {
    const str = req.body.toString('utf8').trim();
    return str ? JSON.parse(str) : {};
  }
  if (typeof req.on !== 'function') {
    return {};
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on?.('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on?.('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on?.('error', reject);
  });
}

export function sendJson(res: ApiResponseLike, status: number, payload: Record<string, unknown>) {
  res.setHeader?.('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(payload);
}

export function parseImagePayload(
  imageBase64: unknown,
  mimeType: unknown
): { data: string; mimeType: string } | { error: string } {
  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
    return { error: 'No image provided. Please upload a valid image.' };
  }

  let detectedMime = typeof mimeType === 'string' ? mimeType.trim().toLowerCase() : '';
  let data = imageBase64.trim();

  const dataUrlMatch = data.match(/^data:([^;]+);base64,(.+)$/s);
  if (dataUrlMatch) {
    if (!detectedMime) {
      detectedMime = dataUrlMatch[1].trim().toLowerCase();
    }
    data = dataUrlMatch[2].replace(/\s+/g, '');
  } else {
    data = data.replace(/\s+/g, '');
  }

  if (detectedMime === 'image/jpg') {
    detectedMime = 'image/jpeg';
  }
  if (!detectedMime) {
    detectedMime = 'image/jpeg';
  }

  if (!ALLOWED_MIME_TYPES.has(detectedMime)) {
    return { error: 'Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP image.' };
  }

  if (!data || data.length < 16) {
    return { error: 'Uploaded image data is empty or corrupted. Please try another image.' };
  }

  return { data, mimeType: detectedMime };
}

export function classifyGeminiError(
  error: any,
  fallbackMessage: string
): { statusCode: number; userMessage: string } {
  const rawMessage = typeof error?.message === 'string' ? error.message : String(error || '');
  const numericStatus = Number(error?.status ?? error?.statusCode ?? error?.code);
  const upperMsg = rawMessage.toUpperCase();

  if (
    numericStatus === 401 ||
    numericStatus === 403 ||
    upperMsg.includes('API_KEY_INVALID') ||
    upperMsg.includes('PERMISSION_DENIED') ||
    upperMsg.includes('UNAUTHENTICATED') ||
    upperMsg.includes('INVALID API KEY')
  ) {
    return {
      statusCode: numericStatus === 403 ? 403 : 401,
      userMessage: 'Invalid or unauthorized Gemini API key. Please check your GEMINI_API_KEY environment variable.',
    };
  }

  if (numericStatus === 429 || upperMsg.includes('RESOURCE_EXHAUSTED') || upperMsg.includes('RATE LIMIT')) {
    return {
      statusCode: 429,
      userMessage: 'API rate limit reached. Please wait a moment and try again.',
    };
  }

  if (numericStatus === 404 || upperMsg.includes('NOT_FOUND')) {
    return {
      statusCode: 404,
      userMessage: `The AI vision model (${MODEL_NAME}) was not found or is currently unavailable.`,
    };
  }

  if (numericStatus === 400 || upperMsg.includes('INVALID_ARGUMENT')) {
    return {
      statusCode: 400,
      userMessage: 'The uploaded image could not be processed. Please try a different JPG, PNG, or WEBP image.',
    };
  }

  if (
    upperMsg.includes('FETCH FAILED') ||
    upperMsg.includes('ECONNREFUSED') ||
    upperMsg.includes('ETIMEDOUT') ||
    upperMsg.includes('ENOTFOUND')
  ) {
    return {
      statusCode: 503,
      userMessage: 'Network error while connecting to the AI vision service. Please try again.',
    };
  }

  return { statusCode: 500, userMessage: fallbackMessage };
}

export function safeParseJson(rawText: string): any {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fencedMatch) {
      return JSON.parse(fencedMatch[1]);
    }
    const objMatch = trimmed.match(/\{[\s\S]*\}/);
    if (objMatch) {
      return JSON.parse(objMatch[0]);
    }
    throw new Error('Could not parse AI analysis response as JSON.');
  }
}

export function getHealthPayload(): HandlerResult {
  return {
    status: 200,
    body: {
      success: true,
      status: 'ok',
      model: MODEL_NAME,
      configured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    },
  };
}

export async function analyzeImage(body: Record<string, any> | null | undefined): Promise<HandlerResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 401,
        body: {
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server. Please add it to your deployment environment variables.',
        },
      };
    }

    const parsedImage = parseImagePayload(body?.imageBase64, body?.mimeType);
    if ('error' in parsedImage) {
      return { status: 400, body: { success: false, error: parsedImage.error } };
    }

    const prompt = `You are an expert AI Vision Analyst and AI Prompt Engineer. Analyze this image thoroughly and provide:
1. A professional comprehensive report covering 12 aspects (generalDescription, objectsDetection, peopleAndSubject, colorsAndCombination, backgroundAnalysis, qualityAssessment, resolutionAndDimensions, textDetection, sceneAndEnvironment, categoryClassification, detailedObservations, improvementSuggestions).
2. A professional AI image generation prompt payload (promptData) designed to recreate this exact image in popular AI image generators (Midjourney, Stable Diffusion, DALL-E 3). Include:
   - generatedPrompt: highly detailed descriptive prompt covering main subject, appearance, texture, background, environment, composition, camera angle, lighting, color palette, style, details, and quality.
   - negativePrompt: STRICTLY image-specific negative prompt tailored directly to the visual elements of this exact image. Do NOT use generic buzzwords like 'blurry, low quality, ugly, deformed, amateur'. Instead, analyze what specific subjects, textures, shapes, reflections, proportions, or colors in this image might be prone to distortion or artifacts if recreated (e.g., if flowers: unnatural petal counts, distorted symmetry, plastic texture; if car: warped body lines, incorrect wheel perspective, unnatural reflections; if portrait: skin texture smoothing, asymmetrical eyes; if landscape: distorted horizon line, unrealistic sky blending). Never copy the positive prompt into the negative prompt.
   - imageStyle: photography style or artistic style category.
   - lightingDescription: clear description of lighting and atmosphere.
   - cameraAndComposition: framing and perspective details.
   - aspectRatio: recommended aspect ratio (e.g., "16:9", "1:1", "4:3", "9:16").

Respond strictly with valid JSON matching the requested schema.`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        {
          type: 'image',
          mime_type: parsedImage.mimeType,
          data: parsedImage.data,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ANALYSIS_SCHEMA,
      },
      store: false,
    });

    const textResponse = interaction.output_text;
    if (!textResponse) {
      console.error('Gemini Analysis Empty Output:', {
        status: interaction.status,
        steps: interaction.steps?.length,
      });
      return {
        status: 502,
        body: {
          success: false,
          error: 'The AI service returned an empty analysis. Please try again.',
        },
      };
    }

    const analysisData = safeParseJson(textResponse);
    return {
      status: 200,
      body: { success: true, data: analysisData, model: MODEL_NAME },
    };
  } catch (error: any) {
    console.error('Gemini Analysis Error:', error);
    const { statusCode, userMessage } = classifyGeminiError(
      error,
      'Failed to analyze image with AI. Please try again.'
    );
    return { status: statusCode, body: { success: false, error: userMessage } };
  }
}

export async function generatePrompt(body: Record<string, any> | null | undefined): Promise<HandlerResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 401,
        body: {
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server. Please add it to your deployment environment variables.',
        },
      };
    }

    const { imageBase64, mimeType, styleVariant } = body ?? {};
    const parsedImage = parseImagePayload(imageBase64, mimeType);
    if ('error' in parsedImage) {
      return { status: 400, body: { success: false, error: parsedImage.error } };
    }

    const variantInstruction =
      styleVariant === 'short'
        ? 'Create a concise, punchy AI image generation prompt (1-2 sentences).'
        : styleVariant === 'cinematic'
        ? 'Create a cinematic, filmic, blockbuster movie style AI image generation prompt with dramatic lighting and color grading.'
        : styleVariant === 'photorealistic'
        ? 'Create an ultra-photorealistic 8K resolution photography prompt with intricate texture details, natural lighting, and DSLR camera specifications.'
        : 'Create a comprehensive, highly detailed professional AI image generation prompt.';

    const prompt = `You are an expert AI Prompt Engineer. Analyze the attached image and generate an AI image-generation prompt package.
${variantInstruction}

CRITICAL INSTRUCTION FOR negativePrompt:
Generate a STRICTLY image-specific negative prompt tailored directly to the visual elements of this exact image. Do NOT use generic buzzwords like 'blurry, low quality, ugly, deformed, amateur'. Instead, analyze what specific subjects, textures, shapes, reflections, proportions, or colors in this image might be prone to distortion or artifacts if recreated (e.g., if flowers: unnatural petal counts, distorted symmetry, plastic texture; if car: warped body lines, incorrect wheel perspective, unnatural reflections; if portrait: skin texture smoothing, asymmetrical eyes; if landscape: distorted horizon line, unrealistic sky blending). Never copy the positive prompt into the negative prompt.

Respond strictly in valid JSON format matching this schema:
{
  "generatedPrompt": "string",
  "negativePrompt": "string",
  "imageStyle": "string",
  "lightingDescription": "string",
  "cameraAndComposition": "string",
  "aspectRatio": "string"
}`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        {
          type: 'image',
          mime_type: parsedImage.mimeType,
          data: parsedImage.data,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: PROMPT_SCHEMA,
      },
      store: false,
    });

    const textResponse = interaction.output_text;
    if (!textResponse) {
      return { status: 502, body: { success: false, error: 'Failed to generate prompt.' } };
    }

    const promptData = safeParseJson(textResponse);
    return { status: 200, body: { success: true, promptData, model: MODEL_NAME } };
  } catch (error: any) {
    console.error('Prompt Generation Error:', error);
    const { statusCode, userMessage } = classifyGeminiError(error, 'Failed to generate AI prompt.');
    return { status: statusCode, body: { success: false, error: userMessage } };
  }
}

export async function chatAboutImage(body: Record<string, any> | null | undefined): Promise<HandlerResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 401,
        body: {
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server. Please add it to your deployment environment variables.',
        },
      };
    }

    const { imageBase64, mimeType, question } = body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      return { status: 400, body: { success: false, error: 'Please enter a question about the image.' } };
    }

    const parsedImage = parseImagePayload(imageBase64, mimeType);
    if ('error' in parsedImage) {
      return { status: 400, body: { success: false, error: parsedImage.error } };
    }

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction:
        'You are VisionAI Pro Assistant, an expert vision AI. Answer the user accurately, helpfully, and concisely based strictly on what is visible in the attached image.',
      input: [
        {
          type: 'image',
          mime_type: parsedImage.mimeType,
          data: parsedImage.data,
        },
        {
          type: 'text',
          text: question.trim(),
        },
      ],
      store: false,
    });

    const answer = interaction.output_text || "I couldn't generate an answer for this image.";
    return { status: 200, body: { success: true, answer, model: MODEL_NAME } };
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    const { statusCode, userMessage } = classifyGeminiError(
      error,
      'Failed to process AI chat query. Please try again.'
    );
    return { status: statusCode, body: { success: false, error: userMessage } };
  }
}

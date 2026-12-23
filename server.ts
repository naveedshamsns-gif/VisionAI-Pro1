import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';
import {
  MODEL_NAME,
  getHealthPayload,
  analyzeImage,
  generatePrompt,
  chatAboutImage,
} from './api/_lib/gemini.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// API Health check
app.get('/api/health', (req, res) => {
  const result = getHealthPayload();
  res.status(result.status).json(result.body);
});

// Image Analysis Endpoint
app.post('/api/analyze', async (req, res) => {
  const result = await analyzeImage(req.body);
  res.status(result.status).json(result.body);
});

// AI Image to Prompt Generator Endpoint
app.post('/api/generate-prompt', async (req, res) => {
  const result = await generatePrompt(req.body);
  res.status(result.status).json(result.body);
});

// AI Chat about Image Endpoint
app.post('/api/chat', async (req, res) => {
  const result = await chatAboutImage(req.body);
  res.status(result.status).json(result.body);
});

// Return JSON 404 for unknown /api routes instead of falling through to SPA HTML
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Global JSON error handler for Express (e.g. body-parser errors or oversized payloads)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error('Express Error:', err);
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: 'Uploaded image is too large to process. Please upload a smaller image (under 20MB).',
    });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Invalid request payload sent to the server.',
    });
  }
  res.status(err?.status || 500).json({
    success: false,
    error: 'An unexpected server error occurred. Please try again.',
  });
});

// Setup Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT} (model: ${MODEL_NAME})`);
  });
}

startServer();

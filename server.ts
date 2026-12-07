import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recognizeDocumentWithGemini } from './src/server/documentRecognizer.ts';
import { validateRecognizePayload } from './src/utils/documentValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      onlineOnly: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/recognize', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

    if (!process.env.GEMINI_API_KEY?.trim()) {
      res.status(500).json({
        error:
          'Server Gemini API key is not configured. Set GEMINI_API_KEY in environment secrets.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const validation = validateRecognizePayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ error: validation.error });
      return;
    }

    try {
      const result = await recognizeDocumentWithGemini(validation.payload);
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gemini Vision recognition failed unexpectedly.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

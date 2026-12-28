import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const VIDEO_CACHE_DIR = path.join(os.tmpdir(), 'emerys-studio-videos');
fs.mkdirSync(VIDEO_CACHE_DIR, { recursive: true });

const ASSETS_DIR = path.resolve(__dirname, 'public/assets/aistudio');
const DEFAULT_LOGO_PATH = path.join(ASSETS_DIR, 'E_merysConseilLOGO_5d82af1a.png');
const BRAND_POST_PATH = path.join(ASSETS_DIR, 'post_9ddbb19d.png');
const PROJECT_VIDEO_PATHS: Record<string, string> = {
  compte_courant: path.join(
    ASSETS_DIR,
    'Pourquoi_laisser_tout_son_argent_sur_son_compte_courant_est_rarement_une_bonne_strate_gie_260375d2.mp4',
  ),
  education_financiere: path.join(
    ASSETS_DIR,
    'emerys-conseil-reel-2-education-financiere_ba65b6bc.mp4',
  ),
  investir_tot: path.join(ASSETS_DIR, 'reels__1_23dfd67d.mp4'),
};

interface CachedVideo {
  filePath: string;
  mimeType: string;
  createdAt: number;
}

const videoRegistry = new Map<string, CachedVideo>();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({ apiKey });
}

function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch = raw.match(/\b(400|401|403|404|429|500|503)\b/);
  const inferredStatus = statusMatch ? Number(statusMatch[1]) : 500;

  if (raw === 'MISSING_API_KEY') {
    return {
      status: 500,
      code: 'MISSING_API_KEY',
      message:
        'Clé GEMINI_API_KEY absente côté serveur. Configurez une clé API payante dans AI Studio (Settings > Secrets) pour utiliser gemini-omni-1.2-flash.',
    };
  }

  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || inferredStatus === 403) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'Accès refusé par l’API Gemini (403). Le modèle vidéo gemini-omni-1.2-flash nécessite une clé API payante configurée dans Settings > Secrets.',
    };
  }

  if (raw.includes('RESOURCE_EXHAUSTED') || inferredStatus === 429) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Quota dépassé ou modèle payant requis (429). Veuillez sélectionner une clé API avec facturation activée dans Settings > Secrets.',
    };
  }

  if (raw.includes('NOT_FOUND') || inferredStatus === 404) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message:
        'Modèle ou ressource introuvable sur l’API Interactions (404). Vérifiez l’accès au modèle gemini-omni-1.2-flash.',
    };
  }

  return {
    status: inferredStatus >= 400 && inferredStatus < 600 ? inferredStatus : 500,
    code: 'GENERATION_FAILED',
    message: `Erreur lors de la génération vidéo Gemini : ${raw}`,
  };
}

function saveVideoBuffer(buffer: Buffer, mimeType: string): { id: string; url: string } {
  const id = crypto.randomUUID();
  const ext = mimeType.includes('webm') ? 'webm' : 'mp4';
  const filePath = path.join(VIDEO_CACHE_DIR, `${id}.${ext}`);
  fs.writeFileSync(filePath, buffer);
  videoRegistry.set(id, { filePath, mimeType, createdAt: Date.now() });
  return { id, url: `/api/video/file/${id}` };
}

async function extractVideoFromInteraction(
  interaction: { id?: string; output_video?: { data?: string; uri?: string; mime_type?: string } | null },
): Promise<{ buffer: Buffer; mimeType: string }> {
  const videoPart = interaction.output_video;
  if (!videoPart) {
    throw new Error('Aucune sortie vidéo retournée par gemini-omni-1.2-flash.');
  }

  const mimeType = videoPart.mime_type || 'video/mp4';

  if (videoPart.data) {
    return { buffer: Buffer.from(videoPart.data, 'base64'), mimeType };
  }

  if (videoPart.uri) {
    const apiKey = process.env.GEMINI_API_KEY || '';
    const separator = videoPart.uri.includes('?') ? '&' : '?';
    const downloadUrl = videoPart.uri.includes('key=')
      ? videoPart.uri
      : `${videoPart.uri}${separator}key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(downloadUrl);
    if (!response.ok) {
      throw new Error(`Impossible de télécharger la vidéo générée (HTTP ${response.status}).`);
    }
    const arrayBuffer = await response.arrayBuffer();
    return { buffer: Buffer.from(arrayBuffer), mimeType };
  }

  throw new Error('La réponse vidéo ne contient ni données base64 ni URI.');
}

async function uploadSourceVideoIfNeeded(ai: GoogleGenAI, projectId: string): Promise<string> {
  const sourcePath = PROJECT_VIDEO_PATHS[projectId] || PROJECT_VIDEO_PATHS.compte_courant;
  if (!fs.existsSync(sourcePath)) {
    throw new Error('Vidéo source introuvable dans public/assets/aistudio/.');
  }

  let videoFile = await ai.files.upload({
    file: sourcePath,
    config: { mimeType: 'video/mp4' },
  });

  const maxWaitMs = 120000;
  const startedAt = Date.now();
  while (videoFile.state === 'PROCESSING') {
    if (Date.now() - startedAt > maxWaitMs) {
      throw new Error('Délai dépassé lors du traitement de la vidéo source par Gemini Files API.');
    }
    await new Promise((resolve) => setTimeout(resolve, 4000));
    videoFile = await ai.files.get({ name: videoFile.name || '' });
  }

  if (videoFile.state === 'FAILED' || !videoFile.uri) {
    throw new Error('Le traitement de la vidéo source a échoué sur Gemini Files API.');
  }

  return videoFile.uri;
}

const VALID_ASPECT_RATIOS = new Set(['9:16', '16:9']);
const VALID_RESOLUTIONS = new Set(['360p', '720p', '1080p']);

function normalizeDuration(raw: unknown, maxSec = 15): `${number}s` {
  const num = Number(String(raw || '10').replace(/s$/i, ''));
  const clamped = Number.isFinite(num) ? Math.min(maxSec, Math.max(3, Math.round(num))) : 10;
  return `${clamped}s` as `${number}s`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      hasLogo: fs.existsSync(DEFAULT_LOGO_PATH),
      hasBrandPost: fs.existsSync(BRAND_POST_PATH),
      hasReel1Video: fs.existsSync(PROJECT_VIDEO_PATHS.investir_tot),
      hasReel2Video: fs.existsSync(PROJECT_VIDEO_PATHS.compte_courant),
    });
  });

  // Generate a new video via Gemini Interactions API (gemini-omni-1.2-flash)
  app.post('/api/video/generate', async (req: Request, res: Response) => {
    try {
      const {
        prompt,
        aspectRatio = '9:16',
        duration = '10s',
        resolution = '720p',
        includeLogo = true,
        mode = 'script_with_logo',
        projectId = 'compte_courant',
        version = 'white',
      } = req.body ?? {};

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Le prompt vidéo est requis.' });
        return;
      }

      const safeAspectRatio = VALID_ASPECT_RATIOS.has(aspectRatio) ? aspectRatio : '9:16';
      const safeResolution = VALID_RESOLUTIONS.has(resolution) ? resolution : '720p';
      const safeDuration = normalizeDuration(duration, 15);
      const safeVersion = version === 'emerys_green' ? 'emerys_green' : 'white';

      const ai = getAiClient();
      const inputParts: Array<Record<string, unknown>> = [];

      if (mode === 'restyle_source_video') {
        const videoUri = await uploadSourceVideoIfNeeded(ai, String(projectId));
        inputParts.push({
          type: 'video',
          uri: videoUri,
        });
      }

      if (includeLogo && fs.existsSync(DEFAULT_LOGO_PATH)) {
        const logoBase64 = fs.readFileSync(DEFAULT_LOGO_PATH).toString('base64');
        inputParts.push({
          type: 'image',
          mime_type: 'image/png',
          data: logoBase64,
        });
      }

      // Attach official Émerys green post reference when generating the green brand version
      if (safeVersion === 'emerys_green' && fs.existsSync(BRAND_POST_PATH)) {
        const postBase64 = fs.readFileSync(BRAND_POST_PATH).toString('base64');
        inputParts.push({
          type: 'image',
          mime_type: 'image/png',
          data: postBase64,
        });
      }

      inputParts.push({
        type: 'text',
        text: prompt.trim(),
      });

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: inputParts.length === 1 ? prompt.trim() : (inputParts as never),
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: safeAspectRatio,
            duration: safeDuration,
            resolution: safeResolution,
          } as never,
        },
        { timeout: 300000 },
      );

      const { buffer, mimeType } = await extractVideoFromInteraction(
        interaction as unknown as {
          id?: string;
          output_video?: { data?: string; uri?: string; mime_type?: string } | null;
        },
      );

      const saved = saveVideoBuffer(buffer, mimeType);
      res.json({
        id: saved.id,
        interactionId: interaction.id,
        videoUrl: saved.url,
        mimeType,
        aspectRatio: safeAspectRatio,
        duration: safeDuration,
        resolution: safeResolution,
        mode,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      console.error('[POST /api/video/generate]', formatted.code, err);
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
      });
    }
  });

  // Multi-turn video editing via previous_interaction_id
  app.post('/api/video/edit', async (req: Request, res: Response) => {
    try {
      const { previousInteractionId, instruction, aspectRatio = '9:16' } = req.body ?? {};

      if (!previousInteractionId || typeof previousInteractionId !== 'string') {
        res.status(400).json({ error: 'Identifiant d’interaction précédent requis.' });
        return;
      }
      if (!instruction || typeof instruction !== 'string' || !instruction.trim()) {
        res.status(400).json({ error: 'Instruction de modification requise.' });
        return;
      }

      const safeAspectRatio = VALID_ASPECT_RATIOS.has(aspectRatio) ? aspectRatio : '9:16';
      const ai = getAiClient();

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          previous_interaction_id: previousInteractionId,
          input: instruction.trim(),
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: safeAspectRatio,
          } as never,
        },
        { timeout: 300000 },
      );

      const { buffer, mimeType } = await extractVideoFromInteraction(
        interaction as unknown as {
          id?: string;
          output_video?: { data?: string; uri?: string; mime_type?: string } | null;
        },
      );

      const saved = saveVideoBuffer(buffer, mimeType);
      res.json({
        id: saved.id,
        interactionId: interaction.id,
        videoUrl: saved.url,
        mimeType,
        aspectRatio: safeAspectRatio,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      console.error('[POST /api/video/edit]', formatted.code, err);
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
      });
    }
  });

  // Multi-turn video extension via previous_interaction_id
  app.post('/api/video/extend', async (req: Request, res: Response) => {
    try {
      const { previousInteractionId, instruction, duration = '10s' } = req.body ?? {};

      if (!previousInteractionId || typeof previousInteractionId !== 'string') {
        res.status(400).json({ error: 'Identifiant d’interaction précédent requis.' });
        return;
      }

      const safeDuration = normalizeDuration(duration, 10);
      const ai = getAiClient();

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          previous_interaction_id: previousInteractionId,
          input:
            typeof instruction === 'string' && instruction.trim()
              ? instruction.trim()
              : 'Continue the whiteboard hand-drawn financial explanation seamlessly on the pure white background with the Émerys Conseil logo centered at the top.',
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: 'video',
            duration: safeDuration,
          } as never,
        },
        { timeout: 300000 },
      );

      const { buffer, mimeType } = await extractVideoFromInteraction(
        interaction as unknown as {
          id?: string;
          output_video?: { data?: string; uri?: string; mime_type?: string } | null;
        },
      );

      const saved = saveVideoBuffer(buffer, mimeType);
      res.json({
        id: saved.id,
        interactionId: interaction.id,
        videoUrl: saved.url,
        mimeType,
        duration: safeDuration,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      console.error('[POST /api/video/extend]', formatted.code, err);
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
      });
    }
  });

  // Serve cached generated videos with Range streaming support
  app.get('/api/video/file/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const entry = videoRegistry.get(id);
    if (!entry || !fs.existsSync(entry.filePath)) {
      res.status(404).json({ error: 'Vidéo introuvable ou expirée.' });
      return;
    }

    const stat = fs.statSync(entry.filePath);
    const totalSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Type', entry.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Number.parseInt(parts[0], 10);
      const end = parts[1] ? Number.parseInt(parts[1], 10) : totalSize - 1;
      const chunkSize = end - start + 1;

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Length', chunkSize);
      fs.createReadStream(entry.filePath, { start, end }).pipe(res);
    } else {
      res.setHeader('Content-Length', totalSize);
      fs.createReadStream(entry.filePath).pipe(res);
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Émerys Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

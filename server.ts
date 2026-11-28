import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_DEFECT_TYPES = [
  'hole',
  'stain',
  'oil_spot',
  'broken_yarn',
  'slub',
  'weft_bar',
  'missing_thread',
  'color_bleed',
] as const;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const DETECTION_PROMPT = `You are a precision industrial textile quality control inspector analyzing a macro photograph of woven or knitted fabric.

Inspect the fabric carefully for real visible textile defects strictly belonging to these 8 classes:
- hole: puncture, tear, burn-through, or open gap breaking through warp and weft threads
- stain: general discoloration, dirt, water mark, or surface contamination
- oil_spot: dark amber/brown/greasy machine lubricant spot saturating fibers
- broken_yarn: snapped, frayed, pulled-out, or loose yarn filament disrupting the weave
- slub: abnormally thick, knotted, or bunched yarn lump protruding along a thread
- weft_bar: horizontal band of uneven tension, density, or shade variation across the weft
- missing_thread: linear horizontal or vertical gap where a warp or weft pick was skipped
- color_bleed: diffused dye migration or unintended pigment spread into surrounding fibers

Rules:
1. Only report defects that are genuinely visible in the image. If the fabric is clean and defect-free, return verdict "pass", qualityScore between 94 and 100, and an empty defects array.
2. For each detected defect, provide accurate normalized bounding box coordinates [ymin, xmin, ymax, xmax] scaled from 0 to 1000 (where 0,0 is top-left and 1000,1000 is bottom-right), tightly framing the defect.
3. Ensure ymin < ymax and xmin < xmax, clamped between 0 and 1000.
4. Set severity to "high" for structural holes, tears, large broken yarns, or severe contamination; "medium" for noticeable oil spots, missing threads, color bleed, or prominent slubs; "low" for minor surface marks or slight weft bars.
5. Set verdict to "fail" if any defect is detected (especially medium/high severity), or "pass" if clean. Compute qualityScore (0-100) reflecting severity and number of defects.
6. Provide a concise, technical 1-sentence description for each defect.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: 'Overall inspection verdict: "pass" or "fail".',
    },
    qualityScore: {
      type: Type.INTEGER,
      description: 'Overall textile quality score from 0 to 100.',
    },
    defects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            description:
              'One of: hole, stain, oil_spot, broken_yarn, slub, weft_bar, missing_thread, color_bleed.',
          },
          confidence: {
            type: Type.NUMBER,
            description: 'Detection confidence score between 0 and 1.',
          },
          severity: {
            type: Type.STRING,
            description: 'Severity level: "low", "medium", or "high".',
          },
          box: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description: 'Normalized bounding box [ymin, xmin, ymax, xmax] in range 0-1000.',
          },
          description: {
            type: Type.STRING,
            description: 'Concise technical inspection note describing the defect.',
          },
        },
        required: ['type', 'confidence', 'severity', 'box', 'description'],
      },
    },
  },
  required: ['verdict', 'qualityScore', 'defects'],
};

function sanitizeDetectionPayload(raw: unknown) {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawDefects = Array.isArray(data.defects) ? data.defects : [];

  const defects = rawDefects
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const rawType = String(item.type ?? 'stain').toLowerCase().replace(/\s+/g, '_');
      const type = (ALLOWED_DEFECT_TYPES as readonly string[]).includes(rawType)
        ? rawType
        : 'stain';

      const confNum = Number(item.confidence);
      const confidence = Number.isFinite(confNum)
        ? Math.min(0.99, Math.max(0.15, confNum > 1 ? confNum / 100 : confNum))
        : 0.85;

      const rawSeverity = String(item.severity ?? 'medium').toLowerCase();
      const severity =
        rawSeverity === 'high' || rawSeverity === 'medium' || rawSeverity === 'low'
          ? rawSeverity
          : 'medium';

      const rawBox = Array.isArray(item.box) ? item.box.map(Number) : [200, 200, 450, 450];
      const clamp = (v: number) => Math.round(Math.min(1000, Math.max(0, Number.isFinite(v) ? v : 0)));
      let ymin = clamp(rawBox[0] ?? 200);
      let xmin = clamp(rawBox[1] ?? 200);
      let ymax = clamp(rawBox[2] ?? 450);
      let xmax = clamp(rawBox[3] ?? 450);
      if (ymax <= ymin + 15) ymax = Math.min(1000, ymin + 60);
      if (xmax <= xmin + 15) xmax = Math.min(1000, xmin + 60);

      const description =
        typeof item.description === 'string' && item.description.trim().length > 0
          ? item.description.trim().slice(0, 220)
          : `Detected ${type.replace('_', ' ')} anomaly in weave structure.`;

      return {
        id: `def-${idx + 1}`,
        type,
        confidence: Number(confidence.toFixed(3)),
        severity,
        box: [ymin, xmin, ymax, xmax] as [number, number, number, number],
        description,
      };
    });

  const rawScore = Number(data.qualityScore);
  const qualityScore = Number.isFinite(rawScore)
    ? Math.round(Math.min(100, Math.max(0, rawScore)))
    : defects.length === 0
      ? 98
      : Math.max(25, 92 - defects.length * 18);

  const verdict =
    data.verdict === 'pass' || data.verdict === 'fail'
      ? data.verdict
      : defects.length === 0
        ? 'pass'
        : 'fail';

  return {
    verdict,
    qualityScore,
    defects,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/detect', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};

      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 64) {
        return res.status(400).json({
          error: 'Invalid fabric image payload. Please upload a valid JPG, PNG, or WebP image.',
        });
      }

      const normalizedMime =
        typeof mimeType === 'string' && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
          ? mimeType.toLowerCase() === 'image/jpg'
            ? 'image/jpeg'
            : mimeType.toLowerCase()
          : 'image/jpeg';

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini Vision API key is not configured on the server. Configure GEMINI_API_KEY in Settings > Secrets, or load a sample fallback inspection.',
        });
      }

      const startedAt = Date.now();
      let lastError: unknown = null;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: normalizedMime,
                    data: cleanBase64,
                  },
                },
                { text: DETECTION_PROMPT },
              ],
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
            },
          });

          const rawText = (response.text ?? '').trim();
          if (!rawText) {
            throw new Error('Empty response returned by Gemini Vision model.');
          }

          const parsed = JSON.parse(rawText);
          const sanitized = sanitizeDetectionPayload(parsed);
          const inferenceMs = Date.now() - startedAt;

          return res.json({
            ...sanitized,
            inferenceMs,
            model: 'gemini-4-hydrogen',
            source: 'live',
          });
        } catch (err) {
          lastError = err;
          if (attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 450));
          }
        }
      }

      const message =
        lastError instanceof Error ? lastError.message : 'Vision inference request failed.';
      return res.status(502).json({
        error: `Gemini Vision analysis failed: ${message}`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected inspection server error.';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LoomSight inspection server listening on http://localhost:${PORT}`);
  });
}

startServer();

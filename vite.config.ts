import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface DiscoveredGGUF {
  relUrl: string;
  fileName: string;
  absPath: string;
  sizeBytes: number;
  sourceRoot: 'public' | 'root';
}

const PREFERRED_GGUF_ORDER = [
  'zexa_ai.gguf',
  'zexa-ai.gguf',
  'zexa.gguf',
  'zexa_brain.gguf',
  'model.gguf',
  'ai_model.gguf'
];

function collectGGUFFiles(dir: string, urlPrefix: string, sourceRoot: 'public' | 'root', depth = 0): DiscoveredGGUF[] {
  if (depth > 2 || !fs.existsSync(dir)) return [];
  const found: DiscoveredGGUF[] = [];
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  for (const entry of entries) {
    const absPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectGGUFFiles(absPath, `${urlPrefix}/${entry.name}`, sourceRoot, depth + 1));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.gguf')) {
      try {
        const stat = fs.statSync(absPath);
        if (stat.size > 0) {
          found.push({
            relUrl: `${urlPrefix}/${entry.name}`.replace(/^\/+/, ''),
            fileName: entry.name,
            absPath,
            sizeBytes: stat.size,
            sourceRoot
          });
        }
      } catch {
        // ignore unreadable entry
      }
    }
  }
  return found;
}

function discoverLocalGGUFModels(): DiscoveredGGUF[] {
  const publicAssetsDir = path.resolve(__dirname, 'public/assets');
  const rootAssetsDir = path.resolve(__dirname, 'assets');

  const all = [
    ...collectGGUFFiles(publicAssetsDir, 'assets', 'public'),
    ...collectGGUFFiles(rootAssetsDir, 'assets', 'root')
  ];

  // Deduplicate by relUrl (prefer public/assets over root assets/)
  const byRelUrl = new Map<string, DiscoveredGGUF>();
  for (const item of all) {
    if (!byRelUrl.has(item.relUrl) || item.sourceRoot === 'public') {
      byRelUrl.set(item.relUrl, item);
    }
  }

  return Array.from(byRelUrl.values()).sort((a, b) => {
    const aPref = PREFERRED_GGUF_ORDER.indexOf(a.fileName.toLowerCase());
    const bPref = PREFERRED_GGUF_ORDER.indexOf(b.fileName.toLowerCase());
    if (aPref !== -1 && bPref !== -1) return aPref - bPref;
    if (aPref !== -1) return -1;
    if (bPref !== -1) return 1;
    return a.sizeBytes - b.sizeBytes || a.fileName.localeCompare(b.fileName);
  });
}

function buildManifestPayload(models: DiscoveredGGUF[]) {
  const qwenModel = models.find((m) => /qwen/i.test(m.fileName)) ?? null;
  return {
    autoDiscovered: true,
    modelFile: models[0]?.relUrl ?? null,
    fileName: models[0]?.fileName ?? null,
    sizeBytes: models[0]?.sizeBytes ?? 0,
    qwenModelFile: qwenModel?.relUrl ?? null,
    qwenFileName: qwenModel?.fileName ?? null,
    qwenSizeBytes: qwenModel?.sizeBytes ?? 0,
    files: models.map((m) => ({
      url: m.relUrl,
      fileName: m.fileName,
      sizeBytes: m.sizeBytes
    }))
  };
}

function serveGGUFWithRange(absPath: string, sizeBytes: number, req: any, res: any): boolean {
  try {
    const rangeHeader = req.headers?.range;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'no-store');

    if (typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
      const [startStr, endStr] = rangeHeader.replace(/^bytes=/, '').split('-');
      const start = Math.max(0, parseInt(startStr, 10) || 0);
      const end = endStr ? Math.min(sizeBytes - 1, parseInt(endStr, 10)) : sizeBytes - 1;
      if (start > end || start >= sizeBytes) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${sizeBytes}`);
        res.end();
        return true;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${sizeBytes}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(absPath, { start, end }).pipe(res);
      return true;
    }

    res.statusCode = 200;
    res.setHeader('Content-Length', String(sizeBytes));
    fs.createReadStream(absPath).pipe(res);
    return true;
  } catch {
    return false;
  }
}

function zexaModelAssetPlugin(): Plugin {
  const attachMiddleware = (middlewares: any) => {
    middlewares.use((req: any, res: any, next: () => void) => {
      const rawUrl = (req.url || '').split('?')[0];
      if (rawUrl === '/assets/model_manifest.json') {
        const models = discoverLocalGGUFModels();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(buildManifestPayload(models), null, 2));
        return;
      }

      if (rawUrl.startsWith('/assets/') && rawUrl.toLowerCase().endsWith('.gguf')) {
        const cleanRel = decodeURIComponent(rawUrl.replace(/^\/+/, ''));
        const publicCandidate = path.resolve(__dirname, 'public', cleanRel);
        if (fs.existsSync(publicCandidate)) {
          // Let Vite serve files under public/assets/ natively with Range support
          next();
          return;
        }
        const models = discoverLocalGGUFModels();
        const rootMatch = models.find((m) => m.relUrl === cleanRel && m.sourceRoot === 'root');
        if (rootMatch && serveGGUFWithRange(rootMatch.absPath, rootMatch.sizeBytes, req, res)) {
          return;
        }
      }

      next();
    });
  };

  return {
    name: 'zexa-auto-model-asset-plugin',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
    closeBundle() {
      const distAssetsDir = path.resolve(__dirname, 'dist/assets');
      if (!fs.existsSync(distAssetsDir)) {
        fs.mkdirSync(distAssetsDir, { recursive: true });
      }
      const models = discoverLocalGGUFModels();
      // Copy any .gguf files placed in root /assets into dist/assets/ for production & APK builds
      for (const model of models) {
        if (model.sourceRoot === 'root') {
          const targetPath = path.resolve(__dirname, 'dist', model.relUrl);
          fs.mkdirSync(path.dirname(targetPath), { recursive: true });
          if (!fs.existsSync(targetPath)) {
            fs.copyFileSync(model.absPath, targetPath);
          }
        }
      }
      fs.writeFileSync(
        path.join(distAssetsDir, 'model_manifest.json'),
        JSON.stringify(buildManifestPayload(models), null, 2)
      );
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    zexaModelAssetPlugin()
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true
  }
});

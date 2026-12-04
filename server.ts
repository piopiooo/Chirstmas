import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

type LightMode = 'warm' | 'festive' | 'twinkle' | 'blink';

interface StoredWish {
  id: string;
  x: number;
  y: number;
  z: number;
  k: number;
  name: string;
  msg: string;
  t: number;
  authorToken: string;
}

interface StoredTree {
  id: string;
  title: string;
  lightMode: LightMode;
  unlockedEarly: boolean;
  createdAt: number;
  ownerToken: string;
  wishes: StoredWish[];
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'trees.json');

const trees = new Map<string, StoredTree>();

function loadTrees(): void {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, StoredTree>;
    if (parsed && typeof parsed === 'object') {
      for (const [id, tree] of Object.entries(parsed)) {
        if (tree && typeof tree.id === 'string' && Array.isArray(tree.wishes)) {
          trees.set(id, tree);
        }
      }
    }
  } catch {
    // Start cleanly if data file is missing or unreadable
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSave(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const payload: Record<string, StoredTree> = {};
      for (const [id, tree] of trees.entries()) {
        payload[id] = tree;
      }
      const tmp = `${DATA_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(payload), 'utf8');
      fs.renameSync(tmp, DATA_FILE);
    } catch {
      // Ignore disk write failure in read-only sandboxes; in-memory state stays live
    }
  }, 150);
}

function makeShortId(): string {
  return crypto.randomBytes(4).toString('hex');
}

function makeSecretToken(): string {
  return crypto.randomBytes(18).toString('hex');
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function isValidCoord(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
}

function isValidLightMode(value: unknown): value is LightMode {
  return value === 'warm' || value === 'festive' || value === 'twinkle' || value === 'blink';
}

function parseAuthorTokens(headerVal: unknown): Set<string> {
  if (typeof headerVal !== 'string') return new Set();
  return new Set(
    headerVal
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 64),
  );
}

function toPublicTree(tree: StoredTree, ownerToken: string, authorTokens: Set<string>) {
  const isOwner = ownerToken.length > 0 && ownerToken === tree.ownerToken;
  return {
    id: tree.id,
    title: tree.title,
    lightMode: tree.lightMode,
    unlockedEarly: tree.unlockedEarly,
    createdAt: tree.createdAt,
    isOwner,
    wishes: tree.wishes.map((w) => ({
      id: w.id,
      x: w.x,
      y: w.y,
      z: w.z,
      k: w.k,
      name: w.name,
      msg: w.msg,
      t: w.t,
      canDelete: isOwner || (w.authorToken.length > 0 && authorTokens.has(w.authorToken)),
    })),
  };
}

loadTrees();

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Create a shared tree (optionally migrating local wishes)
  app.post('/api/trees', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 60) || 'Cây thông của tôi';
    const lightMode: LightMode = isValidLightMode(body.lightMode) ? body.lightMode : 'warm';
    const unlockedEarly = Boolean(body.unlockedEarly);
    const id = makeShortId();
    const ownerToken = makeSecretToken();
    const initialWishes: StoredWish[] = [];

    if (Array.isArray(body.wishes)) {
      for (const raw of body.wishes.slice(0, 120)) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const x = Number(item.x);
        const y = Number(item.y);
        const z = Number(item.z);
        const k = Math.floor(Number(item.k));
        if (!isValidCoord(x, -4, 4) || !isValidCoord(y, 0.4, 6.2) || !isValidCoord(z, -4, 4)) continue;
        if (!Number.isInteger(k) || k < 0 || k > 7) continue;
        initialWishes.push({
          id: `w${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`,
          x: Number(x.toFixed(3)),
          y: Number(y.toFixed(3)),
          z: Number(z.toFixed(3)),
          k,
          name: sanitizeText(item.name, 40) || 'Ẩn danh',
          msg: sanitizeText(item.msg, 240) || 'Giáng sinh an lành!',
          t: typeof item.t === 'number' && Number.isFinite(item.t) ? item.t : Date.now(),
          authorToken: ownerToken,
        });
      }
    }

    const tree: StoredTree = {
      id,
      title,
      lightMode,
      unlockedEarly,
      createdAt: Date.now(),
      ownerToken,
      wishes: initialWishes,
    };
    trees.set(id, tree);
    scheduleSave();

    res.status(201).json({
      tree: toPublicTree(tree, ownerToken, new Set([ownerToken])),
      ownerToken,
    });
  });

  // Fetch a shared tree
  app.get('/api/trees/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const tree = trees.get(id);
    if (!tree) {
      res.status(404).json({ error: 'Không tìm thấy cây thông này.' });
      return;
    }
    const ownerToken = String(req.header('x-owner-token') || '');
    const authorTokens = parseAuthorTokens(req.header('x-author-tokens'));
    res.json({ tree: toPublicTree(tree, ownerToken, authorTokens) });
  });

  // Update tree settings (owner only)
  app.patch('/api/trees/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const tree = trees.get(id);
    if (!tree) {
      res.status(404).json({ error: 'Không tìm thấy cây thông này.' });
      return;
    }
    const ownerToken = String(req.header('x-owner-token') || '');
    if (!ownerToken || ownerToken !== tree.ownerToken) {
      res.status(403).json({ error: 'Chỉ chủ cây thông mới có thể thay đổi thiết lập.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (typeof body.title === 'string') {
      const nextTitle = sanitizeText(body.title, 60);
      if (nextTitle) tree.title = nextTitle;
    }
    if (isValidLightMode(body.lightMode)) {
      tree.lightMode = body.lightMode;
    }
    if (typeof body.unlockedEarly === 'boolean') {
      tree.unlockedEarly = body.unlockedEarly;
    }
    scheduleSave();

    const authorTokens = parseAuthorTokens(req.header('x-author-tokens'));
    res.json({ tree: toPublicTree(tree, ownerToken, authorTokens) });
  });

  // Hang a wish ornament on a shared tree
  app.post('/api/trees/:id/wishes', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const tree = trees.get(id);
    if (!tree) {
      res.status(404).json({ error: 'Không tìm thấy cây thông này.' });
      return;
    }
    if (tree.wishes.length >= 160) {
      res.status(400).json({ error: 'Cây thông đã đầy 160 điều ước rồi!' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const x = Number(body.x);
    const y = Number(body.y);
    const z = Number(body.z);
    const k = Math.floor(Number(body.k));
    if (!isValidCoord(x, -4, 4) || !isValidCoord(y, 0.4, 6.2) || !isValidCoord(z, -4, 4)) {
      res.status(400).json({ error: 'Vị trí treo đồ trang trí không hợp lệ.' });
      return;
    }
    if (!Number.isInteger(k) || k < 0 || k > 7) {
      res.status(400).json({ error: 'Loại đồ trang trí không hợp lệ.' });
      return;
    }
    const authorToken = sanitizeText(body.authorToken, 64) || makeSecretToken();
    const wish: StoredWish = {
      id: `w${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`,
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      z: Number(z.toFixed(3)),
      k,
      name: sanitizeText(body.name, 40) || 'Ẩn danh',
      msg: sanitizeText(body.msg, 240) || 'Giáng sinh an lành!',
      t: Date.now(),
      authorToken,
    };
    tree.wishes.push(wish);
    scheduleSave();

    const ownerToken = String(req.header('x-owner-token') || '');
    const authorTokens = parseAuthorTokens(req.header('x-author-tokens'));
    authorTokens.add(authorToken);

    res.status(201).json({
      wishId: wish.id,
      authorToken,
      tree: toPublicTree(tree, ownerToken, authorTokens),
    });
  });

  // Delete a wish ornament (owner or original author)
  app.delete('/api/trees/:id/wishes/:wishId', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const wishId = String(req.params.wishId || '').trim();
    const tree = trees.get(id);
    if (!tree) {
      res.status(404).json({ error: 'Không tìm thấy cây thông này.' });
      return;
    }
    const idx = tree.wishes.findIndex((w) => w.id === wishId);
    if (idx === -1) {
      res.status(404).json({ error: 'Không tìm thấy lời chúc này.' });
      return;
    }
    const ownerToken = String(req.header('x-owner-token') || '');
    const authorTokens = parseAuthorTokens(req.header('x-author-tokens'));
    const target = tree.wishes[idx];
    const isOwner = ownerToken.length > 0 && ownerToken === tree.ownerToken;
    const isAuthor = target.authorToken.length > 0 && authorTokens.has(target.authorToken);
    if (!isOwner && !isAuthor) {
      res.status(403).json({ error: 'Bạn không có quyền gỡ đồ trang trí này.' });
      return;
    }
    tree.wishes.splice(idx, 1);
    scheduleSave();

    res.json({ tree: toPublicTree(tree, ownerToken, authorTokens) });
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

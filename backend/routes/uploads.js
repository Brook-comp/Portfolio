/**
 * Project photo upload handler & static directory helper.
 *
 * Accepts ANY valid image type (MIME image/* or common image extensions such as
 * .png, .jpg, .jpeg, .webp, .gif, .avif, .svg, .bmp, .ico, .tiff, .heic, .heif, .jxl, etc.).
 *
 * Endpoint:
 *   POST /api/projects/upload (and /api/uploads)
 *     - Supports raw binary upload with Content-Type + X-File-Name header
 *     - Supports JSON body { fileName, mimeType, dataUrl | base64 }
 */

import { Router } from 'express';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAdmin } from '../lib/adminAuth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '../uploads');
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.jpe',
  '.jfif',
  '.webp',
  '.gif',
  '.avif',
  '.svg',
  '.svgz',
  '.bmp',
  '.dib',
  '.ico',
  '.cur',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
  '.jxl',
  '.apng',
  '.jp2',
  '.j2k',
  '.tga',
  '.psd',
  '.raw',
  '.cr2',
  '.nef',
  '.dng',
]);

const MIME_TO_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
  'image/bmp': '.bmp',
  'image/x-ms-bmp': '.bmp',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
  'image/tiff': '.tiff',
  'image/heic': '.heic',
  'image/heif': '.heif',
  'image/jxl': '.jxl',
  'image/apng': '.apng',
};

// Ensure uploads directory exists on startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function sanitizeBaseName(fileName) {
  const parsed = path.parse(String(fileName || 'project-image'));
  const clean = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return clean || 'project-image';
}

function getSafeExtension(fileName, mimeType) {
  const rawExt = path.extname(String(fileName || '')).toLowerCase();
  if (rawExt && ALLOWED_IMAGE_EXTENSIONS.has(rawExt)) {
    return rawExt;
  }

  const normalizedMime = String(mimeType || '').split(';')[0].trim().toLowerCase();
  if (MIME_TO_EXT[normalizedMime]) {
    return MIME_TO_EXT[normalizedMime];
  }

  // Handle any other image/* subtype cleanly (e.g. image/x-portable-pixmap -> .img fallback or subtype)
  if (normalizedMime.startsWith('image/')) {
    const subtype = normalizedMime.slice('image/'.length).replace(/[^a-z0-9]/g, '');
    if (subtype && ALLOWED_IMAGE_EXTENSIONS.has(`.${subtype}`)) {
      return `.${subtype}`;
    }
    if (rawExt && /^\.[a-z0-9]{1,8}$/.test(rawExt)) {
      return rawExt;
    }
    return '.png';
  }

  return '';
}

function isValidImageType(fileName, mimeType) {
  const normalizedMime = String(mimeType || '').split(';')[0].trim().toLowerCase();
  if (normalizedMime.startsWith('image/')) {
    return true;
  }

  const ext = path.extname(String(fileName || '')).toLowerCase();
  if (ext && ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return true;
  }

  return false;
}

function parseDataUrl(input) {
  const raw = String(input || '').trim();
  const match = raw.match(/^data:([^;,]+)?(;base64)?,([\s\S]+)$/i);
  if (!match) {
    return null;
  }
  const mimeType = (match[1] || '').trim().toLowerCase();
  const isBase64 = Boolean(match[2]);
  const payload = match[3];
  const buffer = isBase64
    ? Buffer.from(payload.replace(/\s+/g, ''), 'base64')
    : Buffer.from(decodeURIComponent(payload), 'utf8');
  return {
    mimeType,
    buffer,
  };
}

const router = Router();

const jsonParser = express.json({ limit: '22mb' });
const rawParser = express.raw({
  type: (req) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    return !contentType.includes('application/json');
  },
  limit: '15mb',
});

router.post('/', requireAdmin, jsonParser, rawParser, async (req, res, next) => {
  try {
    let buffer = null;
    let fileName = '';
    let mimeType = '';

    if (Buffer.isBuffer(req.body)) {
      buffer = req.body;
      const encodedName = req.headers['x-file-name'];
      if (typeof encodedName === 'string') {
        try {
          fileName = decodeURIComponent(encodedName);
        } catch {
          fileName = encodedName;
        }
      }
      mimeType = String(req.headers['content-type'] || '').split(';')[0].trim();
    } else if (req.body && typeof req.body === 'object') {
      fileName = typeof req.body.fileName === 'string'
        ? req.body.fileName
        : typeof req.body.filename === 'string'
          ? req.body.filename
          : '';
      mimeType = typeof req.body.mimeType === 'string'
        ? req.body.mimeType
        : typeof req.body.contentType === 'string'
          ? req.body.contentType
          : '';

      if (typeof req.body.dataUrl === 'string' && req.body.dataUrl.startsWith('data:')) {
        const parsed = parseDataUrl(req.body.dataUrl);
        if (!parsed) {
          return res.status(400).json({
            success: false,
            message: 'Invalid image data URL.',
          });
        }
        mimeType = mimeType || parsed.mimeType;
        buffer = parsed.buffer;
      } else if (typeof req.body.base64 === 'string' && req.body.base64.trim()) {
        buffer = Buffer.from(req.body.base64.trim(), 'base64');
      }
    }

    if (!buffer || buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image file data received.',
      });
    }

    if (buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'Image file exceeds the 15 MB upload limit.',
      });
    }

    if (!isValidImageType(fileName, mimeType)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file type. Please select a valid image file.',
      });
    }

    const ext = getSafeExtension(fileName, mimeType) || '.png';
    const baseName = sanitizeBaseName(fileName);
    const storedName = `${baseName}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    const destPath = path.join(UPLOADS_DIR, storedName);

    await fsp.mkdir(UPLOADS_DIR, { recursive: true });
    await fsp.writeFile(destPath, buffer);

    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully.',
      url: `/uploads/${storedName}`,
      fileName: storedName,
      size: buffer.length,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

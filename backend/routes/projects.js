/**
 * Projects CRUD API backed by backend/data/projects.json
 *
 * Public:
 *   GET    /api/projects
 *
 * Admin-protected (x-admin-token):
 *   POST   /api/projects
 *   PUT    /api/projects/reorder
 *   PUT    /api/projects/:id
 *   DELETE /api/projects/:id
 */

import { Router } from 'express';
import crypto from 'node:crypto';
import { requireAdmin } from '../lib/adminAuth.js';
import { isDbConnected } from '../lib/db.js';
import Project from '../models/Project.js';
import { readJsonStore, writeJsonStore } from '../lib/jsonStore.js';
import { PROJECTS as DEFAULT_PROJECTS } from '../lib/projectsData.js';

const PROJECTS_FILE = 'projects.json';
const router = Router();

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function normalizeStringArray(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function isSafeUrlOrPath(value, { allowHash = false, allowDataImage = false } = {}) {
  if (!value) return true;
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  if (allowHash && trimmed.startsWith('#')) return true;
  if (trimmed.startsWith('/')) return true;
  if (allowDataImage && /^data:image\//i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateProjectPayload(body, existing = null) {
  const errors = {};
  const title = typeof body?.title === 'string' ? body.title.trim() : existing?.title || '';
  const category = typeof body?.category === 'string' ? body.category.trim() : existing?.category || 'Full-Stack';
  const tagline = typeof body?.tagline === 'string' ? body.tagline.trim() : existing?.tagline || '';
  const description = typeof body?.description === 'string' ? body.description.trim() : existing?.description || '';

  const hasProjectUrl = body?.projectUrl !== undefined || body?.liveUrl !== undefined;
  const rawProjectUrl = body?.projectUrl !== undefined ? body.projectUrl : body?.liveUrl;
  const projectUrl = hasProjectUrl
    ? (typeof rawProjectUrl === 'string' ? rawProjectUrl.trim() : '')
    : (existing?.projectUrl ?? existing?.liveUrl ?? '');

  const hasGithubUrl = body?.githubUrl !== undefined || body?.repoUrl !== undefined;
  const rawGithubUrl = body?.githubUrl !== undefined ? body.githubUrl : body?.repoUrl;
  const githubUrl = hasGithubUrl
    ? (typeof rawGithubUrl === 'string' ? rawGithubUrl.trim() : '')
    : (existing?.githubUrl ?? existing?.repoUrl ?? '');

  const hasImage = body?.image !== undefined || body?.photo !== undefined;
  const rawImage = body?.image !== undefined ? body.image : body?.photo;
  const image = hasImage
    ? (typeof rawImage === 'string' ? rawImage.trim() : '')
    : (existing?.image ?? existing?.photo ?? '');

  const featured = typeof body?.featured === 'boolean' ? body.featured : Boolean(existing?.featured);

  const tech = body?.tech !== undefined ? normalizeStringArray(body.tech) : existing?.tech || [];
  const highlights = body?.highlights !== undefined ? normalizeStringArray(body.highlights) : existing?.highlights || [];

  if (title.length < 2) errors.title = 'Project title must be at least 2 characters.';
  if (!category) errors.category = 'Category is required.';
  if (description.length < 10 && tagline.length < 10) {
    errors.description = 'Please enter a short summary or description (10+ characters).';
  }
  if (!isSafeUrlOrPath(projectUrl, { allowHash: true })) {
    errors.projectUrl = 'Project URL must start with http://, https://, /, or #.';
  }
  if (!isSafeUrlOrPath(githubUrl)) {
    errors.githubUrl = 'GitHub URL must start with http://, https://, or /.';
  }
  if (!isSafeUrlOrPath(image, { allowDataImage: true })) {
    errors.image = 'Project photo must be a valid image URL or uploaded /uploads/ path.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    projectData: {
      title,
      category,
      tagline: tagline || description.slice(0, 90),
      description: description || tagline,
      tech,
      highlights,
      projectUrl,
      liveUrl: projectUrl,
      githubUrl,
      repoUrl: githubUrl,
      image,
      featured,
    },
  };
}

router.get('/', async (_req, res, next) => {
  try {
    let projects = [];
    
    if (isDbConnected()) {
      console.log('[db] Using MongoDB');
      const dbProjects = await Project.find({}).lean();
      projects = dbProjects.map((p) => ({
        ...p,
        id: p.id || p._id.toString(),
      }));
      
      // If DB is empty, fall back to JSON
      if (projects.length === 0) {
        const jsonData = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
        if (Array.isArray(jsonData) && jsonData.length > 0) {
          console.log('[db] MongoDB empty, using JSON fallback');
          projects = jsonData;
        }
      }
    } else {
      console.log('[db] Using JSON fallback');
      projects = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
    }
    
    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const projects = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
    const { isValid, errors, projectData } = validateProjectPayload(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the project validation errors.',
        errors,
      });
    }

    const baseId = slugify(projectData.title) || 'project';
    const hasCollision = projects.some((p) => p.id === baseId);
    const id = hasCollision ? `${baseId}-${crypto.randomUUID().slice(0, 6)}` : baseId;

    const newProject = { id, ...projectData };
    const updated = [...projects, newProject];
    
    // Always write to JSON file
    await writeJsonStore(PROJECTS_FILE, updated);
    
    // Also save to MongoDB if connected
    if (isDbConnected()) {
      try {
        await Project.create(newProject);
        console.log('[db] Saved to MongoDB');
      } catch (err) {
        console.error('[db] MongoDB save failed:', err.message);
      }
    } else {
      console.log('[db] Using JSON fallback');
    }

    return res.status(201).json({
      success: true,
      message: 'Project added.',
      data: newProject,
      projects: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/reorder', requireAdmin, async (req, res, next) => {
  try {
    const projects = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : null;

    if (!ids) {
      return res.status(400).json({
        success: false,
        message: 'Expected { ids: string[] } for reordering.',
      });
    }

    const byId = new Map(projects.map((p) => [p.id, p]));
    const reordered = [];
    for (const id of ids) {
      if (byId.has(id)) {
        reordered.push(byId.get(id));
        byId.delete(id);
      }
    }
    for (const leftover of byId.values()) {
      reordered.push(leftover);
    }

    // Always write to JSON file
    await writeJsonStore(PROJECTS_FILE, reordered);
    
    // Also save to MongoDB if connected
    if (isDbConnected()) {
      try {
        // Use bulkWrite for atomic update instead of deleteMany + insertMany
        if (reordered.length > 0) {
          const bulkOps = reordered.map((project) => ({
            updateOne: {
              filter: { id: project.id },
              update: { $set: project },
              upsert: true,
            },
          }));
          await Project.bulkWrite(bulkOps);
        }
        console.log('[db] Saved to MongoDB');
      } catch (err) {
        console.error('[db] MongoDB save failed:', err.message);
      }
    } else {
      console.log('[db] Using JSON fallback');
    }
    
    return res.status(200).json({
      success: true,
      message: 'Project order updated.',
      data: reordered,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const projects = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
    const index = projects.findIndex((p) => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    const existing = projects[index];
    const { isValid, errors, projectData } = validateProjectPayload(req.body, existing);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the project validation errors.',
        errors,
      });
    }

    const updatedProject = { ...existing, ...projectData, id: existing.id };
    const updatedList = [...projects];
    updatedList[index] = updatedProject;
    
    // Always write to JSON file
    await writeJsonStore(PROJECTS_FILE, updatedList);
    
    // Also save to MongoDB if connected
    if (isDbConnected()) {
      try {
        await Project.findOneAndUpdate({ id: req.params.id }, updatedProject, { new: true });
        console.log('[db] Saved to MongoDB');
      } catch (err) {
        console.error('[db] MongoDB save failed:', err.message);
      }
    } else {
      console.log('[db] Using JSON fallback');
    }

    return res.status(200).json({
      success: true,
      message: 'Project updated.',
      data: updatedProject,
      projects: updatedList,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const projects = await readJsonStore(PROJECTS_FILE, DEFAULT_PROJECTS, Array.isArray);
    const exists = projects.some((p) => p.id === req.params.id);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    const updatedList = projects.filter((p) => p.id !== req.params.id);
    
    // Always write to JSON file
    await writeJsonStore(PROJECTS_FILE, updatedList);
    
    // Also delete from MongoDB if connected
    if (isDbConnected()) {
      try {
        await Project.deleteOne({ id: req.params.id });
        console.log('[db] Deleted from MongoDB');
      } catch (err) {
        console.error('[db] MongoDB delete failed:', err.message);
      }
    } else {
      console.log('[db] Using JSON fallback');
    }

    return res.status(200).json({
      success: true,
      message: 'Project deleted.',
      projects: updatedList,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

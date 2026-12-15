/**
 * GET /api/portfolio — public portfolio profile & skills data
 * PUT /api/portfolio — admin-protected update persisted to data/portfolio.json
 */

import { Router } from 'express';
import { requireAdmin } from '../lib/adminAuth.js';
import { isDbConnected } from '../lib/db.js';
import Portfolio from '../models/Portfolio.js';
import { readJsonStore, writeJsonStore } from '../lib/jsonStore.js';
import { DEFAULT_PORTFOLIO } from '../lib/portfolioDefaults.js';

const PORTFOLIO_FILE = 'portfolio.json';
const router = Router();

function sanitizeString(value, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback;
}

function sanitizePortfolioPayload(body, current) {
  const errors = {};
  const incomingProfile = body?.profile && typeof body.profile === 'object' ? body.profile : {};
  const incomingSkills = Array.isArray(body?.skillGroups) ? body.skillGroups : current.skillGroups;

  const name = sanitizeString(incomingProfile.name, current.profile.name);
  const email = sanitizeString(incomingProfile.email, current.profile.email);
  const role = sanitizeString(incomingProfile.role, current.profile.role);
  const heroSummary = sanitizeString(incomingProfile.heroSummary, current.profile.heroSummary);
  const bio = sanitizeString(incomingProfile.bio, current.profile.bio);

  if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please provide a valid email address.';
  if (role.length < 2) errors.role = 'Role is required.';
  if (heroSummary.length < 10) errors.heroSummary = 'Hero summary must be at least 10 characters.';
  if (bio.length < 20) errors.bio = 'Bio must be at least 20 characters.';

  const typewriterRoles = Array.isArray(incomingProfile.typewriterRoles)
    ? incomingProfile.typewriterRoles.map((r) => String(r).trim()).filter(Boolean)
    : current.profile.typewriterRoles;

  const aboutHighlights = Array.isArray(incomingProfile.aboutHighlights)
    ? incomingProfile.aboutHighlights
        .map((item, idx) => ({
          id: sanitizeString(item?.id, `highlight-${idx}`),
          label: sanitizeString(item?.label),
          value: sanitizeString(item?.value),
        }))
        .filter((item) => item.label && item.value)
    : current.profile.aboutHighlights;

  const stats = Array.isArray(incomingProfile.stats)
    ? incomingProfile.stats
        .map((s) => ({
          label: sanitizeString(s?.label),
          value: sanitizeString(s?.value),
        }))
        .filter((s) => s.label && s.value)
    : current.profile.stats;

  const sanitizedSkillGroups = incomingSkills
    .map((group, idx) => {
      const title = sanitizeString(group?.title);
      const description = sanitizeString(group?.description);
      const items = Array.isArray(group?.items)
        ? group.items
            .map((item) => {
              if (typeof item === 'string') {
                return { label: item.trim(), icon: 'code' };
              }
              return {
                label: sanitizeString(item?.label),
                icon: sanitizeString(item?.icon, 'code') || 'code',
              };
            })
            .filter((item) => item.label)
        : [];
      return {
        id: sanitizeString(group?.id, `group-${idx + 1}`),
        title,
        description,
        items,
      };
    })
    .filter((group) => group.title);

  if (sanitizedSkillGroups.length === 0) {
    errors.skillGroups = 'At least one skill category is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      profile: {
        ...current.profile,
        shortName: sanitizeString(incomingProfile.shortName, current.profile.shortName) || name.split(' ')[0],
        name,
        fullName: sanitizeString(incomingProfile.fullName, name) || name,
        role,
        typewriterRoles: typewriterRoles.length > 0 ? typewriterRoles : [name],
        heroSummary,
        bio,
        location: sanitizeString(incomingProfile.location, current.profile.location),
        email,
        github: sanitizeString(incomingProfile.github, current.profile.github),
        linkedin: sanitizeString(incomingProfile.linkedin, current.profile.linkedin),
        telegram: sanitizeString(incomingProfile.telegram, current.profile.telegram),
        threads: sanitizeString(incomingProfile.threads, current.profile.threads),
        instagram: sanitizeString(incomingProfile.instagram, current.profile.instagram),
        availability: sanitizeString(incomingProfile.availability, current.profile.availability),
        photoUrl: sanitizeString(incomingProfile.photoUrl, current.profile.photoUrl) || '/biruk-photo.webp',
        phone: sanitizeString(incomingProfile.phone, current.profile.phone),
        cvUrl: sanitizeString(incomingProfile.cvUrl, current.profile.cvUrl) || '/cv/Biruk-Mehabaw-CV.pdf',
        stats,
        aboutHighlights,
      },
      skillGroups: sanitizedSkillGroups,
    },
  };
}

function isPortfolioShape(val) {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val) && val.profile && typeof val.profile === 'object');
}

function normalizePortfolio(raw) {
  const safe = isPortfolioShape(raw) ? raw : {};
  return {
    profile: { ...DEFAULT_PORTFOLIO.profile, ...(safe.profile || {}) },
    skillGroups: Array.isArray(safe.skillGroups) ? safe.skillGroups : DEFAULT_PORTFOLIO.skillGroups,
  };
}

router.get('/', async (_req, res, next) => {
  try {
    let raw;
    
    if (isDbConnected()) {
      console.log('[db] Using MongoDB');
      raw = await Portfolio.findOne({}).lean();
      
      // If DB returns null or empty, fall back to JSON
      if (!raw || !isPortfolioShape(raw)) {
        const jsonData = await readJsonStore(PORTFOLIO_FILE, DEFAULT_PORTFOLIO, isPortfolioShape);
        if (isPortfolioShape(jsonData)) {
          console.log('[db] MongoDB empty, using JSON fallback');
          raw = jsonData;
        } else {
          raw = DEFAULT_PORTFOLIO;
        }
      }
    } else {
      console.log('[db] Using JSON fallback');
      raw = await readJsonStore(PORTFOLIO_FILE, DEFAULT_PORTFOLIO, isPortfolioShape);
    }
    
    const portfolio = normalizePortfolio(raw);
    return res.status(200).json({
      success: true,
      data: portfolio,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/', requireAdmin, async (req, res, next) => {
  try {
    const raw = await readJsonStore(PORTFOLIO_FILE, DEFAULT_PORTFOLIO, isPortfolioShape);
    const current = normalizePortfolio(raw);
    const { isValid, errors, data } = sanitizePortfolioPayload(req.body, current);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please check the portfolio fields and try again.',
        errors,
      });
    }

    // Write to JSON file (always keep as backup)
    await writeJsonStore(PORTFOLIO_FILE, data);
    
    // Also save to MongoDB if connected
    if (isDbConnected()) {
      try {
        await Portfolio.findOneAndUpdate({}, data, { upsert: true, new: true });
        console.log('[db] Saved to MongoDB');
      } catch (err) {
        console.error('[db] MongoDB save failed:', err.message);
      }
    } else {
      console.log('[db] Using JSON fallback');
    }
    
    return res.status(200).json({
      success: true,
      message: 'Portfolio profile and skills updated successfully.',
      data,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

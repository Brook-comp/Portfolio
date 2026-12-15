/**
 * Admin Contact Messages API backed by backend/data/messages.json
 *
 * Protected by x-admin-token:
 *   GET    /api/messages
 *   PATCH  /api/messages/:id
 *   DELETE /api/messages/:id
 */

import { Router } from 'express';
import { requireAdmin } from '../lib/adminAuth.js';
import { isDbConnected } from '../lib/db.js';
import Message from '../models/Message.js';
import { readJsonStore, writeJsonStore } from '../lib/jsonStore.js';

const MESSAGES_FILE = 'messages.json';
const router = Router();

router.use(requireAdmin);

router.get('/', async (_req, res, next) => {
  try {
    let list = [];
    
    if (isDbConnected()) {
      console.log('[db] Using MongoDB');
      const dbMessages = await Message.find({}).sort({ createdAt: -1 }).lean();
      list = dbMessages.map((msg) => ({
        ...msg,
        id: msg.id || msg._id.toString(),
      }));
      
      // If DB is empty, fall back to JSON
      if (list.length === 0) {
        const jsonData = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
        if (Array.isArray(jsonData) && jsonData.length > 0) {
          console.log('[db] MongoDB empty, using JSON fallback');
          list = jsonData;
        }
      }
    } else {
      console.log('[db] Using JSON fallback');
      const raw = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
      list = Array.isArray(raw) ? raw : [];
    }
    
    const normalized = list
      .map((msg) => ({
        ...msg,
        read: Boolean(msg.read),
      }))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const unreadCount = normalized.filter((m) => !m.read).length;

    return res.status(200).json({
      success: true,
      count: normalized.length,
      unreadCount,
      data: normalized,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const nextRead = typeof req.body?.read === 'boolean' ? req.body.read : undefined;
    
    if (isDbConnected()) {
      console.log('[db] Using MongoDB');
      const current = await Message.findOne({ id: req.params.id }).lean();
      
      if (!current) {
        return res.status(404).json({
          success: false,
          message: 'Message not found.',
        });
      }
      
      const readValue = nextRead !== undefined ? nextRead : !Boolean(current.read);
      const updated = await Message.findOneAndUpdate(
        { id: req.params.id },
        { $set: { read: readValue } },
        { new: true }
      ).lean();
      
      // Also sync to JSON file
      try {
        const raw = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
        const list = Array.isArray(raw) ? raw : [];
        const index = list.findIndex((msg) => msg.id === req.params.id);
        if (index !== -1) {
          list[index] = { ...list[index], read: readValue };
          await writeJsonStore(MESSAGES_FILE, list);
        }
      } catch (err) {
        console.error('[db] JSON sync failed:', err.message);
      }
      
      return res.status(200).json({
        success: true,
        message: readValue ? 'Message marked as read.' : 'Message marked as unread.',
        data: { ...updated, id: updated.id || updated._id.toString() },
      });
    } else {
      console.log('[db] Using JSON fallback');
      const raw = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
      const list = Array.isArray(raw) ? raw : [];
      const index = list.findIndex((msg) => msg.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({
          success: false,
          message: 'Message not found.',
        });
      }

      const current = list[index];
      const readValue = nextRead !== undefined ? nextRead : !Boolean(current.read);
      const updated = { ...current, read: readValue };
      const nextList = [...list];
      nextList[index] = updated;

      await writeJsonStore(MESSAGES_FILE, nextList);

      return res.status(200).json({
        success: true,
        message: readValue ? 'Message marked as read.' : 'Message marked as unread.',
        data: updated,
      });
    }
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (isDbConnected()) {
      console.log('[db] Using MongoDB');
      const deleted = await Message.findOneAndDelete({ id: req.params.id }).lean();
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Message not found.',
        });
      }
      
      // Also sync to JSON file
      try {
        const raw = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
        const list = Array.isArray(raw) ? raw : [];
        const nextList = list.filter((msg) => msg.id !== req.params.id);
        await writeJsonStore(MESSAGES_FILE, nextList);
      } catch (err) {
        console.error('[db] JSON sync failed:', err.message);
      }
      
      return res.status(200).json({
        success: true,
        message: 'Message deleted.',
      });
    } else {
      console.log('[db] Using JSON fallback');
      const raw = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
      const list = Array.isArray(raw) ? raw : [];
      const exists = list.some((msg) => msg.id === req.params.id);

      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Message not found.',
        });
      }

      const nextList = list.filter((msg) => msg.id !== req.params.id);
      await writeJsonStore(MESSAGES_FILE, nextList);

      return res.status(200).json({
        success: true,
        message: 'Message deleted.',
      });
    }
  } catch (err) {
    return next(err);
  }
});

export default router;

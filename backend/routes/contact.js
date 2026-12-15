/**
 * POST /api/contact
 *
 * Validates the contact form payload, persists the entry to
 * data/messages.json, and optionally delivers an email notification
 * via nodemailer when SMTP environment variables are configured.
 */

import { Router } from 'express';
import crypto from 'node:crypto';

import { isDbConnected } from '../lib/db.js';
import Message from '../models/Message.js';
import { readJsonStore, writeJsonStore } from '../lib/jsonStore.js';
import { validateContactPayload } from '../lib/validate.js';
import { sendContactNotification } from '../lib/mailer.js';

const MESSAGES_FILE = 'messages.json';
const router = Router();

router.post('/', async (req, res) => {
  // 1. Validate
  const { isValid, errors, sanitized } = validateContactPayload(req.body);
  if (!isValid) {
    return res.status(400).json({
      success: false,
      message: 'Please fix the highlighted fields and try again.',
      errors,
    });
  }

  // 2. Build record
  const record = {
    id: crypto.randomUUID(),
    ...sanitized,
    read: false,
    createdAt: new Date().toISOString(),
  };

  // 3. Persist to JSON file safely
  try {
    const existing = await readJsonStore(MESSAGES_FILE, [], Array.isArray);
    const list = Array.isArray(existing) ? existing : [];
    list.push(record);
    await writeJsonStore(MESSAGES_FILE, list);
  } catch (err) {
    console.error('[contact] Failed to persist submission:', err);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while saving your message. Please try again later.',
    });
  }

  // 3b. Also save to MongoDB if connected
  if (isDbConnected()) {
    try {
      await Message.create(record);
      console.log('[db] Message saved to MongoDB');
    } catch (err) {
      console.error('[db] MongoDB save failed:', err.message);
    }
  }

  // 4. Best-effort email notification (never blocks the response)
  const emailResult = await sendContactNotification(record);

  // 5. Respond
  return res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Your message has been received.',
    id: record.id,
    createdAt: record.createdAt,
    emailSent: emailResult.sent,
  });
});

export default router;

/**
 * Shared validation helpers for contact form payloads.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and sanitizes a contact form request body.
 *
 * @param {unknown} body - Raw request body
 * @returns {{ isValid: boolean, errors: Record<string,string>, sanitized: object }}
 */
export function validateContactPayload(body) {
  const errors = {};

  const name    = typeof body?.name    === 'string' ? body.name.trim()    : '';
  const email   = typeof body?.email   === 'string' ? body.email.trim()   : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }
  if (subject && subject.length > 150) {
    errors.subject = 'Subject must be 150 characters or fewer.';
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = 'Message must be between 10 and 2000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      email,
      subject: subject || 'Portfolio Inquiry',
      message,
    },
  };
}

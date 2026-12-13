/**
 * Optional nodemailer transporter.
 *
 * Returns null when SMTP environment variables are not configured so the
 * rest of the application can skip email delivery gracefully without
 * throwing.
 *
 * Required env vars to enable email:
 *   SMTP_HOST      e.g. smtp.gmail.com
 *   SMTP_PORT      e.g. 587
 *   SMTP_USER      your sending address
 *   SMTP_PASS      app password or SMTP password
 *   NOTIFY_EMAIL   address that receives contact notifications
 */

import nodemailer from 'nodemailer';

/**
 * Builds and returns a nodemailer Transporter, or null if SMTP is not
 * configured.
 *
 * @returns {import('nodemailer').Transporter | null}
 */
function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

/**
 * Sends a contact notification email.
 *
 * Returns { sent: boolean, error?: string } to indicate email delivery status.
 * When SMTP is not configured, returns { sent: false }.
 * When SMTP is configured but delivery fails, returns { sent: false, error: 'reason' }.
 * When email is delivered successfully, returns { sent: true }.
 *
 * Never throws — always safe to await.
 *
 * @param {{ name: string, email: string, subject: string, message: string, id: string, createdAt: string }} entry
 * @returns {Promise<{ sent: boolean, error?: string }>}
 */
export async function sendContactNotification(entry) {
  const transporter = createTransporter();
  if (!transporter) {
    // SMTP not configured — skip silently
    console.log(
      `[mailer] SMTP disabled — message ${entry.id} saved to messages.json but not emailed. Set SMTP_HOST, SMTP_USER, SMTP_PASS to enable.`
    );
    return { sent: false };
  }

  const notifyEmail = process.env.NOTIFY_EMAIL || 'birukmehabaw12@gmail.com';

  const mailOptions = {
    from: `"Portfolio Contact Form" <${process.env.SMTP_USER}>`,
    to: notifyEmail,
    replyTo: `"${entry.name}" <${entry.email}>`,
    subject: `[Portfolio] New Contact: ${entry.subject}`,
    text: [
      `─────────────────────────────────────────────────────────`,
      `New Contact Form Submission`,
      `─────────────────────────────────────────────────────────`,
      ``,
      `From       : ${entry.name}`,
      `Email      : ${entry.email}`,
      `Subject    : ${entry.subject}`,
      `Submitted  : ${entry.createdAt}`,
      `Reference  : ${entry.id}`,
      `Source     : Portfolio Contact Form`,
      ``,
      `─────────────────────────────────────────────────────────`,
      `MESSAGE`,
      `─────────────────────────────────────────────────────────`,
      ``,
      entry.message,
      ``,
      `─────────────────────────────────────────────────────────`,
      `Reply to this email to respond directly to ${entry.name}.`,
    ].join('\n'),
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:20px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.1)">
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#0891b2,#06b6d4);padding:24px;text-align:center">
            <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:600">New Portfolio Contact</h1>
            <p style="margin:8px 0 0;color:#e0f2fe;font-size:14px">Submitted from your portfolio contact form</p>
          </div>
          
          <!-- Contact Details -->
          <div style="padding:24px;background:#ffffff">
            <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
              <tr>
                <td style="padding:10px 0;color:#64748b;font-size:13px;font-weight:600;width:120px;vertical-align:top">From</td>
                <td style="padding:10px 0;color:#0f172a;font-size:14px">
                  <strong>${entry.name}</strong>
                </td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#64748b;font-size:13px;font-weight:600;vertical-align:top">Email</td>
                <td style="padding:10px 0">
                  <a href="mailto:${entry.email}" style="color:#0891b2;text-decoration:none;font-size:14px">${entry.email}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#64748b;font-size:13px;font-weight:600;vertical-align:top">Subject</td>
                <td style="padding:10px 0;color:#0f172a;font-size:14px">${entry.subject}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#64748b;font-size:13px;font-weight:600;vertical-align:top">Received</td>
                <td style="padding:10px 0;color:#64748b;font-size:13px">${new Date(entry.createdAt).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#64748b;font-size:13px;font-weight:600;vertical-align:top">Reference ID</td>
                <td style="padding:10px 0;color:#64748b;font-size:12px;font-family:monospace">${entry.id}</td>
              </tr>
            </table>
            
            <!-- Message Body -->
            <div style="border-top:2px solid #e2e8f0;padding-top:20px">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:16px;font-weight:600">Message</h2>
              <div style="background:#f8fafc;border-left:4px solid #0891b2;padding:16px;border-radius:6px">
                <p style="margin:0;color:#334155;font-size:14px;line-height:1.6;white-space:pre-wrap">${entry.message}</p>
              </div>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background:#f8fafc;padding:20px 24px;border-top:1px solid #e2e8f0;text-align:center">
            <p style="margin:0;color:#64748b;font-size:13px">
              💬 <strong>Reply to this email</strong> to respond directly to ${entry.name}
            </p>
            <p style="margin:8px 0 0;color:#94a3b8;font-size:12px">
              This notification was sent from your portfolio contact form
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[mailer] ✓ Email notification sent to ${notifyEmail} for contact ID ${entry.id}`);
    return { sent: true };
  } catch (err) {
    // Best-effort: log but do not bubble up so the HTTP 201 still goes out
    const errorMessage = err?.message || 'Unknown error';
    console.error(`[mailer] ✗ Failed to send email for ${entry.id}:`, errorMessage);
    return { sent: false, error: errorMessage };
  }
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  MapPin,
  Send,
  Sparkles,
  Github,
  Linkedin,
  SendHorizontal,
  AtSign,
  Instagram,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

function validateClientForm(values) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter at least 2 characters for your name.';
  }
  if (!emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return errors;
}

export default function ContactForm({ profile = PROFILE }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', message: '', id: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'idle', message: '', id: '' });

    const clientErrors = validateClientForm(formData);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const rawText = await response.text();
      let data = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (!data) {
        setStatus({
          type: 'error',
          message: 'Could not reach the backend server. Ensure Express is running on port 5000.',
          id: '',
        });
        return;
      }

      if (!response.ok) {
        if (data?.errors) {
          setFieldErrors(data.errors);
        }
        setStatus({
          type: 'error',
          message: data?.message || 'Unable to send your message right now.',
          id: '',
        });
        return;
      }

      setStatus({
        type: 'success',
        message: data.message || 'Your message was sent successfully!',
        id: data.id || '',
      });
      setFormData(INITIAL_FORM);
      setFieldErrors({});
    } catch {
      setStatus({
        type: 'error',
        message: 'Could not reach the backend server. Ensure Express is running on port 5000.',
        id: '',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">// Get in Touch</span>
          <h2 className="section-title">Let&apos;s build something together</h2>
          <p className="section-subtitle">
            Have a project, collaboration idea, or role in mind? Send a message directly to my
            Express backend API.
          </p>
        </motion.div>

        <div className="contact-grid">
          <motion.div
            className="card contact-info-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.06 }}
          >
            <h3 className="card-title" style={{ marginBottom: '0.25rem' }}>
              Direct Details
            </h3>
            <p className="card-desc" style={{ marginBottom: '0.5rem' }}>
              Open to full-stack web engineering opportunities, React frontends, and Node.js APIs.
            </p>

            <div className="contact-meta-item">
              <Mail size={19} className="contact-meta-icon" />
              <div>
                <span className="contact-meta-label">Email</span>
                <a href={`mailto:${profile.email}`} className="contact-meta-value contact-meta-link">
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="contact-meta-item">
              <MapPin size={19} className="contact-meta-icon" />
              <div>
                <span className="contact-meta-label">Location</span>
                <span className="contact-meta-value">{profile.location}</span>
              </div>
            </div>

            <div className="contact-meta-item">
              <Sparkles size={19} className="contact-meta-icon" />
              <div>
                <span className="contact-meta-label">API Endpoint</span>
                <span className="contact-meta-value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}>
                  POST /api/contact
                </span>
              </div>
            </div>

            <div>
              <span className="contact-meta-label" style={{ marginBottom: '0.6rem' }}>
                Socials
              </span>
              <div className="social-links-row">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <Github size={15} />
                  <span>GitHub</span>
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <Linkedin size={15} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={profile.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <SendHorizontal size={15} />
                  <span>Telegram</span>
                </a>
                <a
                  href={profile.threads}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <AtSign size={15} />
                  <span>Threads</span>
                </a>
                <a
                  href={profile.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <Instagram size={15} />
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </motion.div>

          <motion.form
            className="card contact-form"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.14 }}
          >
            {status.type === 'success' && (
              <div className="alert alert-success" role="status">
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div>{status.message}</div>
                  {status.id && (
                    <div style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: '0.2rem' }}>
                      Reference ID: {status.id}
                    </div>
                  )}
                </div>
              </div>
            )}

            {status.type === 'error' && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>{status.message}</div>
              </div>
            )}

            <div className="form-row">
              <div className="field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Alex Mercer"
                  value={formData.name}
                  onChange={handleChange}
                  className={fieldErrors.name ? 'has-error' : ''}
                  required
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>

              <div className="field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="alex@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldErrors.email ? 'has-error' : ''}
                  required
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="contact-subject">Subject (Optional)</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Full-Stack Project Inquiry"
                value={formData.subject}
                onChange={handleChange}
                className={fieldErrors.subject ? 'has-error' : ''}
              />
              {fieldErrors.subject && <span className="field-error">{fieldErrors.subject}</span>}
            </div>

            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Tell me about your project, timeline, and goals..."
                value={formData.message}
                onChange={handleChange}
                className={fieldErrors.message ? 'has-error' : ''}
                required
              />
              {fieldErrors.message && <span className="field-error">{fieldErrors.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <Send size={17} />
              <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}

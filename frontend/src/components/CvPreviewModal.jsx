import { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CV_DATA, PROFILE } from '../data/portfolioData';

export default function CvPreviewModal({
  isOpen,
  onClose,
  cvUrl = CV_DATA.fileUrl,
  fullName = PROFILE.fullName,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const resolvedCvUrl = cvUrl || CV_DATA.fileUrl;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            className="cv-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cv-modal-header">
              <div className="cv-modal-title-wrap">
                <div className="cv-modal-icon" aria-hidden="true">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 id="cv-modal-title" className="cv-modal-title">
                    {fullName} — Curriculum Vitae
                  </h3>
                  <span className="cv-modal-subtitle">PDF Document · {CV_DATA.downloadName}</span>
                </div>
              </div>

              <div className="cv-modal-actions">
                <a
                  href={resolvedCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-link"
                >
                  <ExternalLink size={15} />
                  <span>Open in New Tab</span>
                </a>
                <a
                  href={resolvedCvUrl}
                  download={CV_DATA.downloadName}
                  className="btn btn-primary cv-modal-download-btn"
                >
                  <Download size={15} />
                  <span>Download CV</span>
                </a>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={onClose}
                  aria-label="Close CV preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="cv-modal-body">
              <iframe
                src={`${resolvedCvUrl}#view=FitH`}
                title={`${fullName} Curriculum Vitae PDF`}
                className="cv-modal-frame"
              />
            </div>

            <div className="cv-modal-footer">
              <span>
                If the inline PDF preview doesn&apos;t load in your browser, use{' '}
                <a
                  href={resolvedCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-inline-link"
                >
                  Open in New Tab
                </a>{' '}
                or{' '}
                <a
                  href={resolvedCvUrl}
                  download={CV_DATA.downloadName}
                  className="cv-inline-link"
                >
                  Download PDF
                </a>
                .
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

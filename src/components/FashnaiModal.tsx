import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import type { FashnaiModalProps } from '../types';
import { useFashnai } from '../hooks/useFashnai';
import { UploadZone } from './UploadZone';
import { Spinner } from './Spinner';

const DEFAULT_TEXTS = {
  title: 'Virtual Try-On',
  uploadLabel: 'Your photo',
  uploadHint: 'Click or drag & drop a photo of yourself',
  confirmLabel: 'Try It On',
  cancelLabel: 'Cancel',
  loadingLabel: 'Generating your look…',
  resultLabel: 'Your look',
  retryLabel: 'Try again',
  triggerLabel: 'Try On',
};

export function FashnaiModal({
  apiKey,
  src,
  category = 'tops',
  trigger,
  title,
  uploadLabel,
  uploadHint,
  confirmLabel,
  cancelLabel,
  loadingLabel,
  resultLabel,
  retryLabel,
  triggerLabel,
  overlayStyle,
  modalStyle,
  headerStyle,
  bodyStyle,
  footerStyle,
  triggerStyle,
  overlayClassName,
  modalClassName,
  triggerClassName,
  fashnParams,
  onSuccess,
  onError,
  onClose,
}: FashnaiModalProps) {
  const [open, setOpen] = useState(false);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const text = {
    title: title ?? DEFAULT_TEXTS.title,
    uploadLabel: uploadLabel ?? DEFAULT_TEXTS.uploadLabel,
    uploadHint: uploadHint ?? DEFAULT_TEXTS.uploadHint,
    confirmLabel: confirmLabel ?? DEFAULT_TEXTS.confirmLabel,
    cancelLabel: cancelLabel ?? DEFAULT_TEXTS.cancelLabel,
    loadingLabel: loadingLabel ?? DEFAULT_TEXTS.loadingLabel,
    resultLabel: resultLabel ?? DEFAULT_TEXTS.resultLabel,
    retryLabel: retryLabel ?? DEFAULT_TEXTS.retryLabel,
    triggerLabel: triggerLabel ?? DEFAULT_TEXTS.triggerLabel,
  };

  const handleSuccess = useCallback(
    (url: string) => {
      onSuccess?.(url);
    },
    [onSuccess],
  );

  const handleError = useCallback(
    (message: string) => {
      onError?.(message);
    },
    [onError],
  );

  const { state, run, reset } = useFashnai({
    apiKey,
    garmentImage: src,
    category,
    params: fashnParams,
    onSuccess: handleSuccess,
    onError: handleError,
  });

  const handleFile = useCallback((file: File) => {
    setModelFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  }, []);

  const handleClose = useCallback(() => {
    reset();
    setModelFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setOpen(false);
    onClose?.();
  }, [reset, onClose]);

  const handleConfirm = useCallback(() => {
    if (modelFile) run(modelFile);
  }, [modelFile, run]);

  const handleRetry = useCallback(() => {
    reset();
    setModelFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [reset]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, handleClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  // Focus trap
  useEffect(() => {
    if (open) modalRef.current?.focus();
  }, [open]);

  const isLoading = state.status === 'loading';
  const isSuccess = state.status === 'success';
  const isError = state.status === 'error';
  const canSubmit = !!modelFile && state.status === 'idle';

  const triggerEl = trigger ? (
    <span
      onClick={() => setOpen(true)}
      style={{ display: 'inline-flex', cursor: 'pointer' }}
    >
      {trigger}
    </span>
  ) : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '10px 20px',
        background: '#111827',
        color: '#fff',
        border: 'none',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 600,
        cursor: 'pointer',
        ...triggerStyle,
      }}
      className={triggerClassName}
    >
      <HangerIcon />
      {text.triggerLabel}
    </button>
  );

  return (
    <>
      {triggerEl}

      {open &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              ...overlayStyle,
            }}
            className={overlayClassName}
            onClick={(e) => {
              if (e.target === e.currentTarget && !isLoading) handleClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-label={text.title}
          >
            <div
              ref={modalRef}
              tabIndex={-1}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                maxWidth: 680,
                maxHeight: '90vh',
                backgroundColor: '#fff',
                borderRadius: 16,
                boxShadow:
                  '0 25px 50px -12px rgba(0,0,0,0.4)',
                overflow: 'hidden',
                outline: 'none',
                fontFamily:
                  "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                ...modalStyle,
              }}
              className={modalClassName}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px 24px',
                  borderBottom: '1px solid #f3f4f6',
                  ...headerStyle,
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#111827',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {text.title}
                </h2>
                {!isLoading && (
                  <button
                    type="button"
                    onClick={handleClose}
                    style={closeButtonStyle}
                    aria-label="Close"
                  >
                    <CloseIcon />
                  </button>
                )}
              </div>

              {/* Body */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: 24,
                  ...bodyStyle,
                }}
              >
                {isSuccess ? (
                  <ResultView
                    resultUrl={state.resultUrl}
                    garmentSrc={src}
                    label={text.resultLabel}
                  />
                ) : isLoading ? (
                  <LoadingView
                    stage={state.stage}
                    label={text.loadingLabel}
                  />
                ) : (
                  <UploadView
                    garmentSrc={src}
                    previewUrl={previewUrl}
                    onFile={handleFile}
                    uploadLabel={text.uploadLabel}
                    uploadHint={text.uploadHint}
                    error={isError ? state.message : null}
                  />
                )}
              </div>

              {/* Footer */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 12,
                  padding: '16px 24px',
                  borderTop: '1px solid #f3f4f6',
                  ...footerStyle,
                }}
              >
                {isSuccess ? (
                  <>
                    <button
                      type="button"
                      onClick={handleRetry}
                      style={secondaryButtonStyle}
                    >
                      {text.retryLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      style={primaryButtonStyle}
                    >
                      Done
                    </button>
                  </>
                ) : isLoading ? null : (
                  <>
                    <button
                      type="button"
                      onClick={handleClose}
                      style={secondaryButtonStyle}
                    >
                      {text.cancelLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirm}
                      disabled={!canSubmit}
                      style={{
                        ...primaryButtonStyle,
                        opacity: canSubmit ? 1 : 0.4,
                        cursor: canSubmit ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {text.confirmLabel}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

// ── Sub-views ─────────────────────────────────────────────────────────────────

function UploadView({
  garmentSrc,
  previewUrl,
  onFile,
  uploadLabel,
  uploadHint,
  error,
}: {
  garmentSrc: string;
  previewUrl: string | null;
  onFile: (file: File) => void;
  uploadLabel: string;
  uploadHint: string;
  error: string | null;
}) {
  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
        }}
      >
        {/* Garment image */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
            Garment
          </span>
          <div
            style={{
              aspectRatio: '3/4',
              borderRadius: 12,
              overflow: 'hidden',
              border: '2px solid #e5e7eb',
              backgroundColor: '#f9fafb',
            }}
          >
            <img
              src={garmentSrc}
              alt="Garment"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Upload zone */}
        <UploadZone
          onFile={onFile}
          preview={previewUrl}
          label={uploadLabel}
          hint={uploadHint}
        />
      </div>

      {error && (
        <div
          style={{
            marginTop: 16,
            padding: '10px 14px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: 8,
            color: '#b91c1c',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

function LoadingView({
  stage,
  label,
}: {
  stage: string;
  label: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        minHeight: 280,
      }}
    >
      <Spinner size={48} />
      <div style={{ textAlign: 'center' }}>
        <p
          style={{
            margin: '0 0 6px',
            fontSize: 16,
            fontWeight: 600,
            color: '#111827',
          }}
        >
          {label}
        </p>
        <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>{stage}</p>
      </div>
    </div>
  );
}

function ResultView({
  resultUrl,
  garmentSrc,
  label,
}: {
  resultUrl: string;
  garmentSrc: string;
  label: string;
}) {
  return (
    <div>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
        {label}
      </span>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 20,
          marginTop: 8,
        }}
      >
        <div
          style={{
            aspectRatio: '3/4',
            borderRadius: 12,
            overflow: 'hidden',
            border: '2px solid #e5e7eb',
            backgroundColor: '#f9fafb',
          }}
        >
          <img
            src={garmentSrc}
            alt="Garment"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div
          style={{
            aspectRatio: '3/4',
            borderRadius: 12,
            overflow: 'hidden',
            border: '2px solid #6366f1',
            backgroundColor: '#f9fafb',
          }}
        >
          <img
            src={resultUrl}
            alt="Try-on result"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>
      <div style={{ marginTop: 12, textAlign: 'center' }}>
        <a
          href={resultUrl}
          download="tryon-result.jpg"
          style={{
            fontSize: 13,
            color: '#6366f1',
            textDecoration: 'none',
            fontWeight: 500,
          }}
          target="_blank"
          rel="noreferrer"
        >
          Download result
        </a>
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const primaryButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '10px 20px',
  background: '#111827',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'opacity 0.15s',
};

const secondaryButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '10px 20px',
  background: 'transparent',
  color: '#374151',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
};

const closeButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  padding: 0,
  background: '#f3f4f6',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  color: '#6b7280',
};

// ── Icons ─────────────────────────────────────────────────────────────────────

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function HangerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.38 18H3.62a1 1 0 0 1-.76-1.64L12 6" />
      <path d="M12 6V3" />
      <circle cx="12" cy="3" r="1" />
    </svg>
  );
}

import React, {
  useCallback,
  useRef,
  useState,
  type DragEvent,
} from 'react';

interface UploadZoneProps {
  onFile: (file: File) => void;
  preview: string | null;
  label: string;
  hint: string;
  disabled?: boolean;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export function UploadZone({
  onFile,
  preview,
  label,
  hint,
  disabled,
}: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED.includes(file.type)) return;
      onFile(file);
    },
    [onFile],
  );

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = '';
    },
    [handleFile],
  );

  const zoneStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    aspectRatio: '3/4',
    borderRadius: 12,
    border: `2px dashed ${dragging ? '#6366f1' : '#d1d5db'}`,
    backgroundColor: dragging ? '#eef2ff' : '#f9fafb',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'border-color 0.15s, background-color 0.15s',
    overflow: 'hidden',
    userSelect: 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span
        style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}
      >
        {label}
      </span>

      <div
        style={zoneStyle}
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={disabled ? undefined : onDrop}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload photo"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!disabled) inputRef.current?.click();
          }
        }}
      >
        {preview ? (
          <>
            <img
              src={preview}
              alt="Uploaded photo preview"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            {!disabled && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(0,0,0,0)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.15s',
                }}
                className="fashnai-upload-hover"
              >
                <span
                  style={{
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 600,
                    background: 'rgba(0,0,0,0.5)',
                    padding: '4px 10px',
                    borderRadius: 999,
                    opacity: 0,
                  }}
                  className="fashnai-upload-hover-label"
                >
                  Change photo
                </span>
              </div>
            )}
          </>
        ) : (
          <>
            <UploadIcon />
            <span style={{ fontSize: 13, color: '#6b7280', textAlign: 'center', padding: '0 16px' }}>
              {hint}
            </span>
            <span style={{ fontSize: 11, color: '#9ca3af' }}>
              JPG, PNG, WEBP
            </span>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        style={{ display: 'none' }}
        onChange={onInputChange}
        disabled={disabled}
      />
    </div>
  );
}

function UploadIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#9ca3af"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

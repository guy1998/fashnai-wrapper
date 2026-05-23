import type { CSSProperties, ReactNode } from 'react';

export type GarmentCategory = 'tops' | 'bottoms' | 'one-pieces';

export type TryOnMode = 'quality' | 'balanced' | 'performance';

export type JobStatus =
  | 'starting'
  | 'in_queue'
  | 'processing'
  | 'completed'
  | 'failed';

export interface FashnaiRunParams {
  /** Adjusts hands for a more natural look */
  adjust_hands?: boolean;
  /** Restores the original background */
  restore_background?: boolean;
  /** Preserves original clothes details */
  restore_clothes?: boolean;
  /** For garments longer than a standard top */
  long_top?: boolean;
  /** Covers feet for full-length garments */
  cover_feet?: boolean;
  /** Keeps the garment flat and unfolded */
  flat_lay?: boolean;
  /** Processing quality vs speed tradeoff */
  mode?: TryOnMode;
  /** Number of output images to generate (1–4) */
  num_samples?: number;
  /** Random seed for reproducibility (-1 for random) */
  seed?: number;
}

export interface FashnaiModalProps {
  /**
   * Your Fashn.ai API key. Get one at https://fashn.ai/
   */
  apiKey: string;

  /**
   * The garment/clothes image source — accepts a URL or base64 data URI,
   * exactly like the `src` attribute on an `<img>` element.
   */
  src: string;

  /**
   * Category of the garment. Required by the Fashn.ai API.
   * @default 'tops'
   */
  category?: GarmentCategory;

  /**
   * Custom element that opens the modal when clicked.
   * If omitted a default "Try On" button is rendered.
   */
  trigger?: ReactNode;

  // ── Text customisation ────────────────────────────────────────────────
  /** Modal heading */
  title?: string;
  /** Label shown above the photo upload area */
  uploadLabel?: string;
  /** Hint text shown inside the upload dropzone */
  uploadHint?: string;
  /** Text on the submit button */
  confirmLabel?: string;
  /** Text on the cancel / close button */
  cancelLabel?: string;
  /** Text shown while the API is processing */
  loadingLabel?: string;
  /** Heading shown above the result image */
  resultLabel?: string;
  /** Text on the "Try again" button shown with the result */
  retryLabel?: string;
  /** Default trigger button label (only used when `trigger` is not set) */
  triggerLabel?: string;

  // ── Style overrides ───────────────────────────────────────────────────
  overlayStyle?: CSSProperties;
  modalStyle?: CSSProperties;
  headerStyle?: CSSProperties;
  bodyStyle?: CSSProperties;
  footerStyle?: CSSProperties;
  triggerStyle?: CSSProperties;

  overlayClassName?: string;
  modalClassName?: string;
  triggerClassName?: string;

  // ── Advanced API params ───────────────────────────────────────────────
  fashnParams?: FashnaiRunParams;

  // ── Callbacks ─────────────────────────────────────────────────────────
  /** Called with the result image URL on success */
  onSuccess?: (resultUrl: string) => void;
  /** Called with the error message on failure */
  onError?: (error: string) => void;
  /** Called whenever the modal closes */
  onClose?: () => void;
}

// ── Internal API shapes ───────────────────────────────────────────────────────

export interface RunResponse {
  id: string;
  error?: string | null;
}

export interface StatusResponse {
  id: string;
  status: JobStatus;
  output?: string[];
  error?: string | null;
}

export type TryOnState =
  | { status: 'idle' }
  | { status: 'loading'; stage: string }
  | { status: 'success'; resultUrl: string }
  | { status: 'error'; message: string };

import type {
  FashnaiRunParams,
  GarmentCategory,
  RunResponse,
  StatusResponse,
} from './types';

const BASE_URL = 'https://api.fashn.ai/v1';
const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 120; // 4 minutes

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function startTryOn(
  apiKey: string,
  modelImage: string,
  garmentImage: string,
  category: GarmentCategory,
  params: FashnaiRunParams = {},
): Promise<string> {
  const response = await fetch(`${BASE_URL}/run`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model_image: modelImage,
      garment_image: garmentImage,
      category,
      ...params,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new Error(`Fashn.ai API error (${response.status}): ${text}`);
  }

  const data: RunResponse = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return data.id;
}

export async function pollUntilDone(
  apiKey: string,
  jobId: string,
  onStageChange?: (stage: string) => void,
): Promise<string> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    await sleep(POLL_INTERVAL_MS);

    const response = await fetch(`${BASE_URL}/status/${jobId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!response.ok) {
      throw new Error(`Status check failed (${response.status})`);
    }

    const data: StatusResponse = await response.json();

    onStageChange?.(statusLabel(data.status));

    if (data.status === 'completed') {
      const url = data.output?.[0];
      if (!url) throw new Error('No output image returned');
      return url;
    }

    if (data.status === 'failed') {
      throw new Error(data.error ?? 'Try-on job failed');
    }
  }

  throw new Error('Timed out waiting for try-on result');
}

function statusLabel(status: StatusResponse['status']): string {
  switch (status) {
    case 'starting':
      return 'Starting…';
    case 'in_queue':
      return 'In queue…';
    case 'processing':
      return 'Processing…';
    default:
      return 'Working…';
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

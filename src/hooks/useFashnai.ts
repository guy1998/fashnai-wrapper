import { useCallback, useRef, useState } from 'react';
import { fileToBase64, pollUntilDone, startTryOn } from '../api';
import type {
  FashnaiRunParams,
  GarmentCategory,
  TryOnState,
} from '../types';

interface UseFashnaiOptions {
  apiKey: string;
  garmentImage: string;
  category: GarmentCategory;
  params?: FashnaiRunParams;
  onSuccess?: (resultUrl: string) => void;
  onError?: (message: string) => void;
}

interface UseFashnaiReturn {
  state: TryOnState;
  run: (modelFile: File) => Promise<void>;
  reset: () => void;
}

export function useFashnai({
  apiKey,
  garmentImage,
  category,
  params,
  onSuccess,
  onError,
}: UseFashnaiOptions): UseFashnaiReturn {
  const [state, setState] = useState<TryOnState>({ status: 'idle' });
  const abortRef = useRef(false);

  const run = useCallback(
    async (modelFile: File) => {
      abortRef.current = false;
      setState({ status: 'loading', stage: 'Preparing image…' });

      try {
        const modelBase64 = await fileToBase64(modelFile);

        if (abortRef.current) return;
        setState({ status: 'loading', stage: 'Sending request…' });

        const jobId = await startTryOn(
          apiKey,
          modelBase64,
          garmentImage,
          category,
          params,
        );

        if (abortRef.current) return;

        const resultUrl = await pollUntilDone(apiKey, jobId, (stage) => {
          if (!abortRef.current) {
            setState({ status: 'loading', stage });
          }
        });

        if (abortRef.current) return;

        setState({ status: 'success', resultUrl });
        onSuccess?.(resultUrl);
      } catch (err) {
        if (abortRef.current) return;
        const message =
          err instanceof Error ? err.message : 'An unknown error occurred';
        setState({ status: 'error', message });
        onError?.(message);
      }
    },
    [apiKey, garmentImage, category, params, onSuccess, onError],
  );

  const reset = useCallback(() => {
    abortRef.current = true;
    setState({ status: 'idle' });
  }, []);

  return { state, run, reset };
}

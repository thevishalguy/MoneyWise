import { useCallback, useMemo, useRef, useState } from 'react';
import type { FinanceStats } from '../types';
import type { AiTip } from '../utils/aiCoach';
import { requestCoachAdvice } from '../utils/aiCoach';
import {
  getSelectedProvider,
  PROVIDERS,
  resolveCoach,
  type ProviderInfo,
  type ResolvedCoach,
} from '../utils/coachConfig';

type Status = 'idle' | 'loading' | 'done' | 'error';

export interface UseAiCoach {
  info: ProviderInfo;
  resolved: ResolvedCoach;
  status: Status;
  tips: AiTip[];
  error: string | null;
  generate: (stats: FinanceStats) => Promise<void>;
}

export function useAiCoach(): UseAiCoach {
  const [status, setStatus] = useState<Status>('idle');
  const [tips, setTips] = useState<AiTip[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // The key comes from apikey.env.txt, bundled at build time, so this is stable.
  const resolved = useMemo(() => resolveCoach(getSelectedProvider()), []);
  const info = PROVIDERS[resolved.provider];

  const generate = useCallback(
    async (stats: FinanceStats) => {
      if (!resolved.hasKey) {
        setError('Add an API key to apikey.env.txt to use the AI coach.');
        setStatus('error');
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setError(null);

      try {
        const result = await requestCoachAdvice({
          format: resolved.format,
          provider: resolved.provider,
          apiKey: resolved.apiKey,
          model: resolved.model,
          apiUrl: resolved.apiUrl,
          stats,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setTips(result);
        setStatus('done');
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Something went wrong contacting the coach.');
        setStatus('error');
      }
    },
    [resolved],
  );

  return { info, resolved, status, tips, error, generate };
}

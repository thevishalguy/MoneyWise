// Resolves the Money Coach provider and settings from apikey.env.txt.
//
// The provider is taken from a PROVIDER=... line if present, otherwise it is
// detected from the key's prefix (e.g. nvapi- → NVIDIA), so pasting a bare key
// into apikey.env.txt is enough.

import { keyFileValue } from './keyFile';

export type ProviderId = 'anthropic' | 'openai' | 'gemini' | 'nvidia' | 'custom';
export type ApiFormat = 'anthropic' | 'openai' | 'gemini';
export type KeySource = 'file' | 'none';

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  /** Request/response shape the endpoint speaks. */
  format: ApiFormat;
  defaultUrl: string;
  defaultModel: string;
}

export const PROVIDERS: Record<ProviderId, ProviderInfo> = {
  anthropic: {
    id: 'anthropic',
    label: 'Claude (Anthropic)',
    format: 'anthropic',
    // Routed through the dev-server proxy (vite.config.ts) to avoid browser CORS.
    defaultUrl: '/proxy/anthropic/v1/messages',
    defaultModel: 'claude-sonnet-5-5',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    format: 'openai',
    defaultUrl: '/proxy/openai/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    format: 'gemini',
    defaultUrl: '/proxy/gemini/v1beta/models',
    defaultModel: 'gemini-1.5-flash',
  },
  nvidia: {
    id: 'nvidia',
    label: 'NVIDIA NIM',
    format: 'openai',
    defaultUrl: '/proxy/nvidia/v1/chat/completions',
    defaultModel: 'nvidia/nemotron-3.5-lightning-30b-a3b',
  },
  custom: {
    id: 'custom',
    label: 'Custom endpoint',
    format: 'openai',
    defaultUrl: '',
    defaultModel: '',
  },
};

export interface ResolvedCoach {
  provider: ProviderId;
  format: ApiFormat;
  apiKey: string;
  apiUrl: string;
  model: string;
  keySource: KeySource;
  hasKey: boolean;
}

function isProviderId(value: string): value is ProviderId {
  return (
    value === 'anthropic' ||
    value === 'openai' ||
    value === 'gemini' ||
    value === 'nvidia' ||
    value === 'custom'
  );
}

function isApiFormat(value: string): value is ApiFormat {
  return value === 'anthropic' || value === 'openai' || value === 'gemini';
}

/** Guess the provider from an API key's prefix. */
function detectProvider(key: string): ProviderId | null {
  if (key.startsWith('nvapi-')) return 'nvidia';
  if (key.startsWith('sk-ant-')) return 'anthropic';
  if (key.startsWith('AIza')) return 'gemini';
  if (key.startsWith('sk-')) return 'openai';
  return null;
}

/** API key from apikey.env.txt (PROVIDER-specific name, else the bare key). */
function fileKey(provider: ProviderId): string {
  const specific = provider.toUpperCase();
  const generic = provider === 'custom' ? 'COACH' : specific;
  return (
    keyFileValue(`${generic}_API_KEY`) ||
    keyFileValue(`${specific}_API_KEY`) ||
    keyFileValue('API_KEY')
  );
}

function fileModel(provider: ProviderId): string {
  const specific = provider.toUpperCase();
  const generic = provider === 'custom' ? 'COACH' : specific;
  return keyFileValue(`${generic}_MODEL`) || keyFileValue(`${specific}_MODEL`) || keyFileValue('MODEL');
}

function fileUrl(provider: ProviderId): string {
  const specific = provider.toUpperCase();
  const generic = provider === 'custom' ? 'COACH' : specific;
  return (
    keyFileValue(`${generic}_API_URL`) ||
    keyFileValue(`${specific}_API_URL`) ||
    keyFileValue('API_URL')
  );
}

/** The provider the coach uses: PROVIDER= line, else detected from the key. */
export function getSelectedProvider(): ProviderId {
  const explicit = (keyFileValue('PROVIDER') || keyFileValue('COACH_PROVIDER')).toLowerCase();
  if (isProviderId(explicit)) return explicit;
  return detectProvider(keyFileValue('API_KEY')) ?? 'anthropic';
}

export function resolveCoach(provider: ProviderId): ResolvedCoach {
  const info = PROVIDERS[provider];

  const apiKey = fileKey(provider);
  const apiUrl = fileUrl(provider) || info.defaultUrl;
  const model = fileModel(provider) || info.defaultModel;

  let format = info.format;
  if (provider === 'custom') {
    const fileFormat = keyFileValue('COACH_API_FORMAT') || keyFileValue('API_FORMAT');
    if (fileFormat && isApiFormat(fileFormat)) format = fileFormat;
  }

  return {
    provider,
    format,
    apiKey,
    apiUrl,
    model,
    keySource: apiKey ? 'file' : 'none',
    hasKey: apiKey.length > 0,
  };
}

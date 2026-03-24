// ──────────────────────────────────────────────────────────
//  AI Provider configuration
// ──────────────────────────────────────────────────────────

export type Provider = 'gemini' | 'nvidia'

export interface ProviderConfig {
  id: Provider
  label: string
  placeholder: string
  keyHint: string
  models: ModelOption[]
}

export interface ModelOption {
  id: string
  label: string
}

export const PROVIDERS: ProviderConfig[] = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    placeholder: 'AIzaSy…',
    keyHint: 'Starts with AIza — get free key at aistudio.google.com',
    models: [
      { id: 'gemini-2.0-flash-lite',  label: 'Gemini 2.0 Flash Lite (free tier, 1500 req/day)' },
      { id: 'gemini-1.5-flash',       label: 'Gemini 1.5 Flash (free tier, 1500 req/day)' },
      { id: 'gemini-2.0-flash',       label: 'Gemini 2.0 Flash (free tier, 50 req/day)' },
      { id: 'gemini-1.5-pro',         label: 'Gemini 1.5 Pro (paid)' },
    ],
  },
  {
    id: 'nvidia',
    label: 'NVIDIA NIM',
    placeholder: 'nvapi-…',
    keyHint: 'Starts with nvapi — get free key at build.nvidia.com',
    models: [
      { id: 'google/gemma-3n-e4b-it',                   label: 'Google Gemma 3N E4B (NVIDIA)' },
      { id: 'meta/llama-3.3-70b-instruct',              label: 'Meta LLaMA 3.3 70B Instruct' },
      { id: 'mistralai/mistral-7b-instruct-v0.3',       label: 'Mistral 7B Instruct v0.3' },
      { id: 'nvidia/llama-3.1-nemotron-nano-8b-v1',     label: 'NVIDIA Nemotron Nano 8B' },
      { id: 'microsoft/phi-3-mini-4k-instruct',         label: 'Microsoft Phi-3 Mini 4K' },
      { id: 'google/gemma-3-27b-it',                    label: 'Google Gemma 3 27B' },
    ],
  },
]

export const PROVIDER_STORAGE    = 'cv_maker_provider'
export const MODEL_STORAGE       = 'cv_maker_model'
export const GEMINI_KEY_STORAGE  = 'cv_maker_api_key'
export const NVIDIA_KEY_STORAGE  = 'cv_maker_nvidia_key'

export function getStoredProvider(): Provider {
  return (localStorage.getItem(PROVIDER_STORAGE) as Provider) || 'gemini'
}
export function getStoredModel(provider: Provider): string {
  return localStorage.getItem(MODEL_STORAGE) || PROVIDERS.find(p => p.id === provider)!.models[0].id
}
export function getStoredKey(provider: Provider): string {
  const raw = localStorage.getItem(provider === 'nvidia' ? NVIDIA_KEY_STORAGE : GEMINI_KEY_STORAGE) ?? ''
  return raw.replace(/^bearer\s+/i, '').trim()
}

import { getStoredProvider, getStoredModel, getStoredKey, Provider } from './providers'

export interface AnalysisResult {
  matchPercent: number
  matchedKeywords: string[]
  missingKeywords: string[]
  summary: string
}

/** Quick connectivity test — does NOT run a full analysis */
export async function testApiKey(
  provider: Provider,
  apiKey: string,
  model: string
): Promise<{ ok: boolean; message: string }> {
  try {
    if (provider === 'nvidia') {
      // /v1/models blocks CORS — use a minimal chat completions call instead
      // Rout through local Vite proxy to avoid CORS blocks from NVIDIA
      const res = await fetch('/api/nvidia/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Say OK' }],
          max_tokens: 1,
          stream: false,
        }),
      })
      if (res.status === 401) return { ok: false, message: 'Invalid NVIDIA API key (401 Unauthorized)' }
      if (res.status === 402) return { ok: false, message: 'NVIDIA billing required — upgrade your plan' }
      if (res.status === 422) return { ok: false, message: `Model "${model}" not found or not available on this key` }
      if (res.status === 429) return { ok: true,  message: `✓ Key valid — rate limit hit (try again in a moment)` }
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        return { ok: false, message: (e as any)?.detail ?? (e as any)?.message ?? `HTTP ${res.status}` }
      }
      return { ok: true, message: `✓ NVIDIA key valid — ${model} is responding` }
    }

    // Gemini: tiny generateContent call
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: 'Say OK' }] }], generationConfig: { maxOutputTokens: 5 } }),
      }
    )
    if (res.status === 400) return { ok: false, message: 'Invalid Gemini API key (400 Bad Request)' }
    if (res.status === 401) return { ok: false, message: 'Invalid Gemini API key (401 Unauthorized)' }
    if (res.status === 403) return { ok: false, message: 'API key does not have access to this model' }
    if (res.status === 429) return { ok: true, message: `✓ Key valid — quota limit hit (try again soon)` }
    if (!res.ok) {
      const e = await res.json().catch(() => ({}))
      return { ok: false, message: (e as any)?.error?.message ?? `HTTP ${res.status}` }
    }
    return { ok: true, message: `✓ Gemini key valid — ${model} is responding` }
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Network error — check your connection' }
  }
}



const PROMPT = (cvText: string, jobDescription: string) => `
You are an expert ATS (Applicant Tracking System) and career coach.

Analyse the following CV against the job description and return a JSON object ONLY (no markdown, no prose).

JSON schema:
{
  "matchPercent": <integer 0-100>,
  "matchedKeywords": [<skills/tools present in both CV and JD>],
  "missingKeywords": [<important keywords in JD absent from CV>],
  "summary": "<2-3 sentence plain-English summary of fit>"
}

Rules:
- matchPercent reflects how well the CV satisfies the JD requirements
- Extract meaningful skills, tools, methodologies (not common words)
- Limit each list to at most 15 items
- Return ONLY the raw JSON object, no code fences

--- CV TEXT ---
${cvText.slice(0, 8000)}

--- JOB DESCRIPTION ---
${jobDescription.slice(0, 4000)}
`.trim()

function parseResult(text: string): AnalysisResult {
  const jsonStr = text.replace(/```json?\n?/gi, '').replace(/```/g, '').trim()
  let parsed: any
  try { parsed = JSON.parse(jsonStr) }
  catch { throw new Error('Failed to parse AI response. Please try again.') }
  return {
    matchPercent: Math.min(100, Math.max(0, Math.round(Number(parsed.matchPercent) || 0))),
    matchedKeywords: (parsed.matchedKeywords ?? []).slice(0, 15),
    missingKeywords: (parsed.missingKeywords ?? []).slice(0, 15),
    summary: parsed.summary ?? '',
  }
}

// ── Google Gemini ────────────────────────────────────────────────
async function callGemini(apiKey: string, model: string, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
    }),
  })
  if (res.status === 404) throw Object.assign(new Error('Model not found'), { code: 404 })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg: string = (err as any)?.error?.message ?? `HTTP ${res.status}`
    if (msg.toLowerCase().includes('quota') || res.status === 429)
      throw new Error('API quota exceeded. Try a different model or enable billing at aistudio.google.com')
    throw new Error(msg)
  }
  return (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

// ── NVIDIA NIM (OpenAI-compatible) ───────────────────────────────
async function callNvidia(apiKey: string, model: string, prompt: string): Promise<string> {
  const res = await fetch('/api/nvidia/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024,
      temperature: 0.20,
      top_p: 0.70,
      stream: false,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg: string = (err as any)?.detail ?? (err as any)?.message ?? `HTTP ${res.status}`
    if (res.status === 429 || msg.toLowerCase().includes('quota'))
      throw new Error('NVIDIA API rate limit hit. Wait a moment and try again.')
    throw new Error(msg)
  }
  return (await res.json())?.choices?.[0]?.message?.content ?? ''
}

// ── Public entry point ───────────────────────────────────────────
export async function analyzeCV(cvText: string, jobDescription: string): Promise<AnalysisResult> {
  const provider = getStoredProvider()
  const model    = getStoredModel(provider)
  const apiKey   = getStoredKey(provider)
  const prompt   = PROMPT(cvText, jobDescription)

  if (!apiKey) throw new Error('NO_API_KEY')

  if (provider === 'nvidia') {
    const text = await callNvidia(apiKey, model, prompt)
    return parseResult(text)
  }

  // Gemini: try selected model first, then fall back through lite variants
  const fallbacks = [model, 'gemini-2.0-flash-lite', 'gemini-1.5-flash'].filter(
    (m, i, a) => a.indexOf(m) === i
  )
  let lastErr = ''
  for (const m of fallbacks) {
    try {
      const text = await callGemini(apiKey, m, prompt)
      return parseResult(text)
    } catch (e: any) {
      if (e?.code === 404) { lastErr = e.message; continue }
      throw e
    }
  }
  throw new Error(lastErr || 'No Gemini model responded.')
}

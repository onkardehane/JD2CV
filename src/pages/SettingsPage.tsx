import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Save, Info, Trash2, CheckCircle2, ChevronDown, Wifi, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/Toast'
import { testApiKey } from '@/lib/gemini'
import {
  PROVIDERS, Provider,
  PROVIDER_STORAGE, MODEL_STORAGE,
  GEMINI_KEY_STORAGE, NVIDIA_KEY_STORAGE,
  getStoredProvider, getStoredModel, getStoredKey,
} from '@/lib/providers'

export function SettingsPage() {
  const [provider, setProvider] = useState<Provider>(getStoredProvider)
  const [model, setModel]       = useState<string>(() => getStoredModel(getStoredProvider()))
  const [draft, setDraft]       = useState<string>(() => getStoredKey(getStoredProvider()))
  const [showKey, setShowKey]   = useState(false)
  const [saved, setSaved]       = useState(false)
  const [testing, setTesting]   = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)

  const providerConfig = PROVIDERS.find(p => p.id === provider)!
  const keyStorage     = provider === 'nvidia' ? NVIDIA_KEY_STORAGE : GEMINI_KEY_STORAGE
  const isKeySet       = !!getStoredKey(provider)

  const handleProviderChange = (next: Provider) => {
    setProvider(next)
    setModel(PROVIDERS.find(p => p.id === next)!.models[0].id)
    setDraft(getStoredKey(next))
    setSaved(false)
    setShowKey(false)
    setTestResult(null)
  }

  const handleSave = () => {
    const trimmed = draft.trim().replace(/^bearer\s+/i, '').trim()
    if (trimmed) localStorage.setItem(keyStorage, trimmed)
    else localStorage.removeItem(keyStorage)
    localStorage.setItem(PROVIDER_STORAGE, provider)
    localStorage.setItem(MODEL_STORAGE, model)
    if (trimmed) setDraft(trimmed)
    setSaved(true)
    toast('Settings saved!', 'success')
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClear = () => {
    localStorage.removeItem(keyStorage)
    setDraft('')
    setSaved(false)
    setTestResult(null)
    toast('API key removed', 'info')
  }

  const handleTest = async () => {
    const key = draft.trim().replace(/^bearer\s+/i, '').trim()
    if (!key) { toast('Paste your API key first', 'error'); return }
    setTesting(true)
    setTestResult(null)
    const result = await testApiKey(provider, key, model)
    setTestResult(result)
    setTesting(false)
    toast(result.message, result.ok ? 'success' : 'error')
  }

  const cleanDraft  = draft.trim().replace(/^bearer\s+/i, '')
  const keyLooksWrong = cleanDraft.length > 0 && (
    (provider === 'gemini' && !cleanDraft.startsWith('AIza')) ||
    (provider === 'nvidia' && !cleanDraft.startsWith('nvapi-'))
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h2 className="text-xl font-bold gradient-text">Settings</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Configure your AI provider and model</p>
      </div>

      {/* Provider selector */}
      <div className="rounded-2xl border border-border/60 bg-card/60 glow-border p-5 space-y-5">
        <h3 className="text-sm font-semibold text-foreground">AI Provider</h3>

        <div className="grid grid-cols-2 gap-3">
          {PROVIDERS.map(p => (
            <button
              key={p.id}
              onClick={() => handleProviderChange(p.id)}
              className={cn(
                'rounded-xl border p-3 text-left transition-all duration-200',
                provider === p.id
                  ? 'border-primary/50 bg-primary/10 text-foreground'
                  : 'border-border/60 bg-muted/30 text-muted-foreground hover:border-border hover:text-foreground'
              )}
            >
              <p className="text-sm font-semibold">{p.label}</p>
              <p className="text-[11px] mt-0.5 opacity-70">{p.models.length} models available</p>
            </button>
          ))}
        </div>

        {/* Model selector */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Model
          </label>
          <div className="relative">
            <select
              value={model}
              onChange={e => setModel(e.target.value)}
              className="w-full appearance-none bg-muted/40 border border-border/80 rounded-xl px-4 py-2.5 pr-10 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            >
              {providerConfig.models.map(m => (
                <option key={m.id} value={m.id} className="bg-card text-foreground">
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* API Key */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              API Key
            </label>
            {isKeySet && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                <CheckCircle2 size={10} /> Key saved
              </span>
            )}
          </div>

          <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-500/8 border border-indigo-500/15 text-xs text-indigo-300">
            <Info size={13} className="shrink-0 mt-0.5" />
            <span>{providerConfig.keyHint}</span>
          </div>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={draft}
              onChange={e => { setDraft(e.target.value); setSaved(false) }}
              placeholder={providerConfig.placeholder}
              autoComplete="off"
              className="w-full bg-muted/40 border border-border/80 rounded-xl px-4 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/30 transition-all font-mono"
            />
            <button
              onClick={() => setShowKey(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <AnimatePresence>
            {keyLooksWrong && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-[11px] text-amber-400 flex items-center gap-1 px-1"
              >
                ⚠ Key doesn't match selected provider
                {provider === 'gemini' && ' (should start with AIza)'}
                {provider === 'nvidia' && ' (should start with nvapi-)'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            onClick={handleSave}
            disabled={!draft.trim()}
            whileTap={{ scale: 0.98 }}
            className={cn(
              'flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-semibold transition-all',
              saved
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : draft.trim()
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            )}
          >
            <Save size={14} />
            {saved ? 'Saved!' : 'Save Settings'}
          </motion.button>

          <button
            onClick={handleTest}
            disabled={testing || !draft.trim()}
            className={cn(
              'flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-semibold border transition-all',
              testing || !draft.trim()
                ? 'border-border/40 text-muted-foreground cursor-not-allowed'
                : 'border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10'
            )}
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : <Wifi size={14} />}
            {testing ? 'Testing…' : 'Test Connection'}
          </button>

          {isKeySet && (
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors"
            >
              <Trash2 size={13} />
              Remove key
            </button>
          )}
        </div>

        <AnimatePresence>
          {testResult && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                'rounded-xl px-4 py-2.5 text-sm font-medium border',
                testResult.ok
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/25 text-red-400'
              )}
            >
              {testResult.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* About */}
      <div className="rounded-2xl border border-border/60 bg-card/60 glow-border p-5 space-y-3">
        <h3 className="text-sm font-semibold text-foreground">About JD2CV</h3>
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-mono text-foreground">0.1.0</span>
          </div>
          <div className="flex justify-between">
            <span>Active Provider</span>
            <span className="font-mono text-foreground">{providerConfig.label}</span>
          </div>
          <div className="flex justify-between">
            <span>Active Model</span>
            <span className="font-mono text-foreground truncate max-w-[180px] text-right">{model}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

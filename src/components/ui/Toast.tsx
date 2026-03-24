import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, CheckCircle2, Info } from 'lucide-react'

export type ToastVariant = 'error' | 'success' | 'info'

interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

let toastListeners: Array<(toast: ToastItem) => void> = []

export function toast(message: string, variant: ToastVariant = 'info') {
  const item: ToastItem = { id: Date.now().toString(), message, variant }
  toastListeners.forEach(fn => fn(item))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    const handler = (item: ToastItem) => {
      setToasts(prev => [...prev, item])
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== item.id))
      }, 4500)
    }
    toastListeners.push(handler)
    return () => {
      toastListeners = toastListeners.filter(fn => fn !== handler)
    }
  }, [])

  const dismiss = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

  const iconMap = {
    error: <AlertCircle size={15} className="text-red-400 shrink-0" />,
    success: <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />,
    info: <Info size={15} className="text-indigo-400 shrink-0" />,
  }

  const colorMap = {
    error: 'border-red-500/30 bg-red-500/10',
    success: 'border-emerald-500/30 bg-emerald-500/10',
    info: 'border-indigo-500/30 bg-indigo-500/10',
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border backdrop-blur-sm shadow-xl text-sm text-foreground max-w-xs ${colorMap[t.variant]}`}
          >
            {iconMap[t.variant]}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="text-muted-foreground hover:text-foreground transition-colors shrink-0 mt-0.5">
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

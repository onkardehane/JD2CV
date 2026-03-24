import { motion } from 'framer-motion'
import { Loader2, Sparkles, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalyzeButtonProps {
  onClick: () => void
  isLoading: boolean
  disabled: boolean
}

export function AnalyzeButton({ onClick, isLoading, disabled }: AnalyzeButtonProps) {
  return (
    <motion.button
      id="analyze-cv-btn"
      onClick={onClick}
      disabled={disabled || isLoading}
      whileHover={!disabled && !isLoading ? { scale: 1.01 } : {}}
      whileTap={!disabled && !isLoading ? { scale: 0.98 } : {}}
      className={cn(
        'relative w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 overflow-hidden group',
        disabled
          ? 'bg-muted text-muted-foreground cursor-not-allowed'
          : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50'
      )}
    >
      {/* Gradient shimmer on hover */}
      {!disabled && !isLoading && (
        <span className="absolute inset-0 bg-gradient-to-r from-violet-500 via-indigo-500 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}

      <span className="relative flex items-center gap-2">
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Analyzing your CV…</span>
          </>
        ) : (
          <>
            <Sparkles size={15} />
            <span>Analyze with AI</span>
            {!disabled && <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />}
          </>
        )}
      </span>
    </motion.button>
  )
}

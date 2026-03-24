import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { CheckCircle2, XCircle, Tag } from 'lucide-react'

interface KeywordsListProps {
  title: string
  keywords: string[]
  variant: 'matched' | 'missing'
  isLoading: boolean
  hasAnalyzed: boolean
}

const SKELETON_WIDTHS = ['w-20', 'w-28', 'w-16', 'w-24', 'w-18', 'w-22']

export function KeywordsList({ title, keywords, variant, isLoading, hasAnalyzed }: KeywordsListProps) {
  const Icon = variant === 'matched' ? CheckCircle2 : XCircle
  const iconColor = variant === 'matched' ? 'text-emerald-400' : 'text-red-400'
  const badgeClass = variant === 'matched'
    ? 'bg-emerald-500/12 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/20'
    : 'bg-red-500/12 border-red-500/25 text-red-300 hover:bg-red-500/20'

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon size={14} className={iconColor} />
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">{title}</h3>
        {hasAnalyzed && !isLoading && (
          <span className={cn(
            'ml-auto text-[11px] font-mono rounded-full px-1.5 py-0.5 border',
            variant === 'matched'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          )}>
            {keywords.length}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 min-h-[40px]">
        {isLoading ? (
          // Skeleton chips
          SKELETON_WIDTHS.map((w, i) => (
            <div
              key={i}
              className={cn('h-6 rounded-full shimmer', w)}
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))
        ) : !hasAnalyzed ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground/60 w-full py-2">
            <Tag size={12} />
            <span>Keywords will appear after analysis</span>
          </div>
        ) : keywords.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">None found</p>
        ) : (
          <AnimatePresence>
            {keywords.map((kw, i) => (
              <motion.span
                key={kw}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
                className={cn(
                  'inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-medium border cursor-default select-none transition-colors duration-150',
                  badgeClass
                )}
              >
                {kw}
              </motion.span>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

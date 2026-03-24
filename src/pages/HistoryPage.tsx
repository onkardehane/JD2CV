import { motion } from 'framer-motion'
import { Clock, Trash2, TrendingUp, XCircle, CheckCircle2, ChevronRight } from 'lucide-react'
import { useHistory } from '@/lib/useHistory'
import { cn } from '@/lib/utils'

export function HistoryPage() {
  const { history, clearHistory } = useHistory()

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold gradient-text">Analysis History</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your past CV analyses — {history.length} record{history.length !== 1 ? 's' : ''}
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors"
          >
            <Trash2 size={13} />
            Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-muted-foreground/50">
          <Clock size={48} strokeWidth={1} />
          <div className="text-center">
            <p className="text-sm font-medium">No analyses yet</p>
            <p className="text-xs mt-1">Run your first CV analysis on the Dashboard</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((record, i) => {
            const scoreColor =
              record.matchPercent >= 70
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : record.matchPercent >= 40
                ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                : 'text-red-400 bg-red-500/10 border-red-500/20'

            return (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="rounded-2xl border border-border/60 bg-card/60 glow-border p-4 hover:bg-card/80 transition-colors group"
              >
                <div className="flex items-start gap-4">
                  {/* Score badge */}
                  <div className={cn(
                    'shrink-0 w-14 h-14 rounded-xl border flex flex-col items-center justify-center',
                    scoreColor
                  )}>
                    <span className="text-xl font-bold tabular-nums">{record.matchPercent}</span>
                    <span className="text-[10px] font-medium">%</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-foreground truncate">{record.fileName}</p>
                      <ChevronRight size={13} className="text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                      {record.jobSnippet}
                    </p>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 size={11} />
                        {record.matchedKeywords.length} matched
                      </span>
                      <span className="flex items-center gap-1 text-red-400">
                        <XCircle size={11} />
                        {record.missingKeywords.length} missing
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground ml-auto">
                        <TrendingUp size={11} />
                        {new Date(record.date).toLocaleDateString(undefined, {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                {record.summary && (
                  <p className="mt-3 pt-3 border-t border-border/40 text-xs text-muted-foreground italic leading-relaxed">
                    {record.summary}
                  </p>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

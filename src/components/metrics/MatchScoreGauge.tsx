import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { TrendingUp, Target } from 'lucide-react'

interface MatchScoreGaugeProps {
  percent: number
  isLoading: boolean
  hasAnalyzed: boolean
}

function getScoreColor(pct: number) {
  if (pct >= 70) return { stroke: '#10b981', glow: 'shadow-emerald-500/20', label: 'Strong Match', labelColor: 'text-emerald-400' }
  if (pct >= 40) return { stroke: '#f59e0b', glow: 'shadow-amber-500/20', label: 'Moderate Match', labelColor: 'text-amber-400' }
  return { stroke: '#ef4444', glow: 'shadow-red-500/20', label: 'Weak Match', labelColor: 'text-red-400' }
}

export function MatchScoreGauge({ percent, isLoading, hasAnalyzed }: MatchScoreGaugeProps) {
  const [displayed, setDisplayed] = useState(0)
  const color = getScoreColor(displayed)

  // Animate number counter
  useEffect(() => {
    if (!hasAnalyzed) { setDisplayed(0); return }
    let frame: number
    let current = 0
    const step = () => {
      current = Math.min(current + 1.5, percent)
      setDisplayed(Math.round(current))
      if (current < percent) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [percent, hasAnalyzed])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative w-40 h-40 rounded-full shadow-xl ${color.glow}`}>
        {isLoading ? (
          <div className="w-40 h-40 rounded-full shimmer" />
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-full h-full"
          >
            <CircularProgressbar
              value={displayed}
              strokeWidth={8}
              styles={buildStyles({
                pathColor: color.stroke,
                trailColor: 'hsl(223 34% 14%)',
                pathTransitionDuration: 0.5,
              })}
            />
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-foreground tabular-nums">
                {displayed}
                <span className="text-lg font-medium text-muted-foreground">%</span>
              </span>
              {hasAnalyzed && (
                <div className={`flex items-center gap-1 text-[11px] font-medium ${color.labelColor}`}>
                  <TrendingUp size={10} />
                  {color.label}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {!hasAnalyzed && !isLoading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Target size={13} />
          <span>Upload your CV and paste a job description to see your match score</span>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface JobDescriptionInputProps {
  value: string
  onChange: (v: string) => void
  isLoading: boolean
}

const MAX_CHARS = 5000

export function JobDescriptionInput({ value, onChange, isLoading }: JobDescriptionInputProps) {
  const [focused, setFocused] = useState(false)
  const remaining = MAX_CHARS - value.length
  const pct = (value.length / MAX_CHARS) * 100

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="job-description-textarea"
          className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
        >
          Job Description <span className="text-primary">*</span>
        </label>
        <span className={cn(
          'text-[11px] font-mono transition-colors',
          remaining < 200 ? 'text-amber-400' : 'text-muted-foreground'
        )}>
          {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
        </span>
      </div>

      <motion.div
        animate={{
          boxShadow: focused
            ? '0 0 0 2px hsl(252 87% 67% / 0.35)'
            : '0 0 0 0px transparent',
        }}
        transition={{ duration: 0.2 }}
        className="rounded-xl overflow-hidden border border-border/80 bg-muted/40"
      >
        <textarea
          id="job-description-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX_CHARS))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={isLoading}
          placeholder="Paste the full job description here…&#10;&#10;Include requirements, responsibilities, and any specific skills mentioned."
          rows={10}
          className={cn(
            'w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 resize-none p-4 outline-none leading-relaxed',
            isLoading && 'opacity-50 cursor-not-allowed'
          )}
        />

        {/* Character progress bar */}
        <div className="h-0.5 bg-muted">
          <motion.div
            className={cn(
              'h-full transition-colors duration-300',
              pct > 90 ? 'bg-amber-500' : 'bg-primary/50'
            )}
            animate={{ width: `${pct}%` }}
            transition={{ ease: 'easeOut' }}
          />
        </div>
      </motion.div>
    </div>
  )
}

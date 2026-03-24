import { useState } from 'react'
import { motion } from 'framer-motion'
import { JobDescriptionInput } from '@/components/input/JobDescriptionInput'
import { CVDropzone } from '@/components/input/CVDropzone'
import { AnalyzeButton } from '@/components/input/AnalyzeButton'
import { MatchScoreGauge } from '@/components/metrics/MatchScoreGauge'
import { KeywordsList } from '@/components/metrics/KeywordsList'
import { PDFViewer } from '@/components/viewer/PDFViewerPlaceholder'
import { FileText, Cpu } from 'lucide-react'

interface DashboardProps {
  isLoading: boolean
  hasAnalyzed: boolean
  matchPercent: number
  missingKeywords: string[]
  matchedKeywords: string[]
  summary: string
  onAnalyze: (jobDescription: string, file: File) => void
}

function SectionCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border/60 bg-card/60 glow-border p-5 ${className}`}>
      {children}
    </div>
  )
}

export function Dashboard({
  isLoading, hasAnalyzed, matchPercent,
  missingKeywords, matchedKeywords, summary, onAnalyze
}: DashboardProps) {
  const [jobDescription, setJobDescription] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)

  const handleAnalyze = () => {
    if (!jobDescription.trim() || !uploadedFile) return
    onAnalyze(jobDescription, uploadedFile)
  }

  const canAnalyze = !!jobDescription.trim() && !!uploadedFile

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-up">
      {/* Page heading */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold gradient-text">JD2CV Studio</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Match your resume to any job description with AI precision
          </p>
        </div>
        {hasAnalyzed && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full"
          >
            <Cpu size={12} className="animate-pulse-slow" />
            Analysis complete
          </motion.div>
        )}
      </div>

      {/* Two-pane layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* ─── LEFT PANE ─── */}
        <div className="lg:col-span-2 space-y-4">
          <SectionCard>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center">
                <FileText size={14} className="text-indigo-400" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">Input</h3>
              <span className="text-xs text-muted-foreground ml-auto">Step 1 of 2</span>
            </div>
            <div className="space-y-5">
              <CVDropzone onFileAccepted={setUploadedFile} isLoading={isLoading} />
              <JobDescriptionInput
                value={jobDescription}
                onChange={setJobDescription}
                isLoading={isLoading}
              />
              <AnalyzeButton
                onClick={handleAnalyze}
                isLoading={isLoading}
                disabled={!canAnalyze}
              />
            </div>
          </SectionCard>
        </div>

        {/* ─── RIGHT PANE ─── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Score + Keywords row */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {/* Match Score */}
            <SectionCard className="sm:col-span-2 flex flex-col items-center">
              <div className="flex items-center gap-2 mb-4 w-full">
                <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center">
                  <Cpu size={14} className="text-violet-400" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">Match Score</h3>
              </div>
              <MatchScoreGauge
                percent={matchPercent}
                isLoading={isLoading}
                hasAnalyzed={hasAnalyzed}
              />
            </SectionCard>

            {/* Keywords */}
            <SectionCard className="sm:col-span-3 space-y-5">
              <KeywordsList
                title="Matched Keywords"
                keywords={matchedKeywords}
                variant="matched"
                isLoading={isLoading}
                hasAnalyzed={hasAnalyzed}
              />
              <div className="h-px bg-border/50" />
              <KeywordsList
                title="Missing Keywords"
                keywords={missingKeywords}
                variant="missing"
                isLoading={isLoading}
                hasAnalyzed={hasAnalyzed}
              />
            </SectionCard>
          </div>

          {/* AI Summary */}
          {hasAnalyzed && summary && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-border/60 bg-card/60 glow-border p-4"
            >
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                AI Summary
              </p>
              <p className="text-sm text-foreground/80 leading-relaxed">{summary}</p>
            </motion.div>
          )}

          {/* PDF Viewer */}
          <PDFViewer
            file={uploadedFile}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  )
}

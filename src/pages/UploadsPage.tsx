import { motion } from 'framer-motion'
import { Upload, FileText, Info } from 'lucide-react'

export function UploadsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h2 className="text-xl font-bold gradient-text">Uploads</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your uploaded CV files
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border/60 bg-card/60 glow-border p-6"
      >
        <div className="flex items-start gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <Upload size={15} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">CV Library</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Upload and manage multiple versions of your CV
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-500/8 border border-indigo-500/15 text-xs text-indigo-300 mb-6">
          <Info size={13} className="shrink-0 mt-0.5" />
          <span>
            This feature is coming soon. For now, upload your CV directly on the{' '}
            <a href="/" className="underline hover:text-indigo-200">Dashboard</a>{' '}
            for each analysis.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {['Master CV', 'Tech-focused CV', 'Management CV'].map((name, i) => (
            <div
              key={i}
              className="rounded-xl border border-dashed border-border/60 bg-muted/20 p-4 flex flex-col items-center gap-2 opacity-40"
            >
              <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center">
                <FileText size={18} className="text-muted-foreground" />
              </div>
              <p className="text-xs font-medium text-muted-foreground">{name}</p>
              <p className="text-[10px] text-muted-foreground/50">Not uploaded</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

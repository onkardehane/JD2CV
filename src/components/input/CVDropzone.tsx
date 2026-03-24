import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CVDropzoneProps {
  onFileAccepted: (file: File) => void
  isLoading: boolean
}

type UploadState = 'idle' | 'uploading' | 'done'

export function CVDropzone({ onFileAccepted, isLoading }: CVDropzoneProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted[0]) return
    const f = accepted[0]
    setFile(f)
    setUploadState('uploading')
    setUploadProgress(0)

    // Simulate upload progress
    let prog = 0
    const interval = setInterval(() => {
      prog += Math.random() * 30
      if (prog >= 100) {
        prog = 100
        clearInterval(interval)
        setUploadState('done')
        onFileAccepted(f)
      }
      setUploadProgress(Math.min(prog, 100))
    }, 120)
  }, [onFileAccepted])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: isLoading,
  })

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setFile(null)
    setUploadState('idle')
    setUploadProgress(0)
  }

  const formatSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1024 / 1024).toFixed(2)} MB`

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Master CV <span className="text-primary">*</span>
      </label>

      <div
        {...getRootProps()}
        id="cv-dropzone"
        className={cn(
          'relative rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden',
          isDragActive
            ? 'border-primary bg-primary/8 scale-[1.01]'
            : file
            ? 'border-emerald-500/50 bg-emerald-500/5 cursor-default'
            : 'border-border/80 bg-muted/40 hover:border-primary/50 hover:bg-muted/60',
          isLoading && 'opacity-60 pointer-events-none'
        )}
      >
        <input {...getInputProps()} id="cv-file-input" />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 px-4 text-center gap-3"
            >
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300',
                isDragActive
                  ? 'bg-primary/20 scale-110'
                  : 'bg-muted border border-border'
              )}>
                <Upload
                  size={20}
                  className={isDragActive ? 'text-primary' : 'text-muted-foreground'}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {isDragActive ? 'Drop your CV here' : 'Drag & drop your CV'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF only · Max 10 MB
                </p>
              </div>
              <button
                type="button"
                className="h-7 px-4 text-xs font-medium rounded-lg bg-muted hover:bg-muted/80 border border-border/60 text-foreground transition-colors"
              >
                Browse files
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-500/15 border border-red-500/20 flex items-center justify-center shrink-0">
                  <FileText size={16} className="text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {uploadState === 'done' ? (
                    <CheckCircle size={16} className="text-emerald-400" />
                  ) : (
                    <Loader2 size={16} className="text-primary animate-spin" />
                  )}
                  {!isLoading && (
                    <button
                      onClick={clearFile}
                      id="cv-clear-btn"
                      className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {uploadState === 'uploading' && (
                <div className="mt-3">
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ ease: 'easeOut' }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Uploading… {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

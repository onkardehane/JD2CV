import { useState, useCallback } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import { ZoomIn, ZoomOut, RotateCw, Download, FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

// Use CDN URL matching react-pdf's own bundled pdfjs version — avoids version mismatch
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PDFViewerProps {
  file: File | null
  isLoading: boolean
}

function ToolbarBtn({
  onClick,
  disabled,
  children,
  title,
}: {
  onClick?: () => void
  disabled?: boolean
  children: React.ReactNode
  title?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'w-7 h-7 rounded-md flex items-center justify-center transition-all text-xs',
        disabled
          ? 'text-muted-foreground/40 cursor-not-allowed'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
      )}
    >
      {children}
    </button>
  )
}

function SkeletonLine({ width, delay = 0 }: { width: string; delay?: number }) {
  return (
    <div
      className={cn('h-2.5 rounded-full shimmer', width)}
      style={{ animationDelay: `${delay}s` }}
    />
  )
}

export function PDFViewer({ file, isLoading }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale, setScale] = useState(1.0)
  const [rotation, setRotation] = useState(0)
  const [loadError, setLoadError] = useState(false)

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    setCurrentPage(1)
    setLoadError(false)
  }, [])

  const handleDownload = () => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl border border-border/60 overflow-hidden glow-border">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-red-500/15 border border-red-500/20 flex items-center justify-center">
            <FileText size={12} className="text-red-400" />
          </div>
          <span className="text-xs font-medium text-foreground truncate max-w-[160px]">
            {file?.name ?? 'No file selected'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <ToolbarBtn
            onClick={() => setScale(s => Math.max(0.5, +(s - 0.15).toFixed(2)))}
            disabled={!file || scale <= 0.5}
            title="Zoom out"
          >
            <ZoomOut size={13} />
          </ToolbarBtn>
          <span className="text-[11px] font-mono text-muted-foreground w-10 text-center">
            {Math.round(scale * 100)}%
          </span>
          <ToolbarBtn
            onClick={() => setScale(s => Math.min(2.5, +(s + 0.15).toFixed(2)))}
            disabled={!file || scale >= 2.5}
            title="Zoom in"
          >
            <ZoomIn size={13} />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => setRotation(r => (r + 90) % 360)}
            disabled={!file}
            title="Rotate"
          >
            <RotateCw size={13} />
          </ToolbarBtn>
          <ToolbarBtn onClick={handleDownload} disabled={!file} title="Download">
            <Download size={13} />
          </ToolbarBtn>

          {/* Page navigation */}
          {numPages > 0 && (
            <div className="flex items-center gap-1 ml-2">
              <ToolbarBtn
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                title="Previous page"
              >
                <ChevronLeft size={13} />
              </ToolbarBtn>
              <div className="h-6 px-2 rounded-md bg-muted border border-border/60 flex items-center gap-1">
                <span className="text-[11px] font-mono text-muted-foreground">
                  {currentPage} / {numPages}
                </span>
              </div>
              <ToolbarBtn
                onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))}
                disabled={currentPage >= numPages}
                title="Next page"
              >
                <ChevronRight size={13} />
              </ToolbarBtn>
            </div>
          )}
        </div>
      </div>

      {/* Page area */}
      <div className="bg-muted/20 p-4 flex justify-center min-h-[320px] overflow-auto">
        {isLoading ? (
          <div className="w-full max-w-sm bg-card rounded-lg shadow-xl overflow-hidden animate-pulse-slow">
            <div className="p-6 space-y-3">
              <SkeletonLine width="w-3/5" delay={0} />
              <SkeletonLine width="w-2/5" delay={0.1} />
              <div className="pt-2 space-y-2">
                <SkeletonLine width="w-full" delay={0.15} />
                <SkeletonLine width="w-11/12" delay={0.2} />
                <SkeletonLine width="w-4/5" delay={0.25} />
              </div>
              <div className="pt-3">
                <SkeletonLine width="w-1/3" delay={0.3} />
              </div>
              <div className="space-y-2">
                <SkeletonLine width="w-full" delay={0.35} />
                <SkeletonLine width="w-11/12" delay={0.4} />
                <SkeletonLine width="w-3/4" delay={0.45} />
              </div>
            </div>
          </div>
        ) : !file ? (
          <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 py-12">
            <FileText size={40} strokeWidth={1} />
            <p className="text-sm">PDF preview will appear here</p>
            <p className="text-xs">Upload a CV to get started</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/50 py-12">
            <FileText size={40} strokeWidth={1} />
            <p className="text-sm">Could not render PDF preview</p>
            <button
              onClick={handleDownload}
              className="text-xs text-primary hover:underline"
            >
              Download to view locally
            </button>
          </div>
        ) : (
          <Document
            file={file}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={() => setLoadError(true)}
            loading={
              <div className="flex items-center gap-2 py-12 text-muted-foreground text-sm">
                <span className="animate-spin">⟳</span> Loading PDF…
              </div>
            }
            className="flex justify-center"
          >
            <Page
              pageNumber={currentPage}
              scale={scale}
              rotate={rotation}
              className="rounded-lg overflow-hidden shadow-2xl"
              renderTextLayer
              renderAnnotationLayer
            />
          </Document>
        )}
      </div>
    </div>
  )
}

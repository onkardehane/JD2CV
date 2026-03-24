import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Dashboard } from './pages/Dashboard'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'
import { UploadsPage } from './pages/UploadsPage'
import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { ToastContainer, toast } from './components/ui/Toast'
import { useHistory } from './lib/useHistory'
import { analyzeCV } from './lib/gemini'
import { extractTextFromPDF } from './lib/pdfParser'
import { getStoredKey, getStoredProvider } from './lib/providers'

export default function App() {
  const [isLoading, setIsLoading] = useState(false)
  const [hasAnalyzed, setHasAnalyzed] = useState(false)
  const [matchPercent, setMatchPercent] = useState(0)
  const [missingKeywords, setMissingKeywords] = useState<string[]>([])
  const [matchedKeywords, setMatchedKeywords] = useState<string[]>([])
  const [summary, setSummary] = useState('')
  const { addRecord } = useHistory()

  const handleAnalyze = async (jobDescription: string, file: File) => {
    if (!jobDescription.trim() || !file) return

    // Check API key via provider-agnostic helper
    const provider = getStoredProvider()
    const apiKey = getStoredKey(provider)
    if (!apiKey) {
      toast('No API key found. Add it in Settings.', 'error')
      return
    }

    setIsLoading(true)
    setHasAnalyzed(false)

    try {
      // 1. Extract text from PDF
      const cvText = await extractTextFromPDF(file)
      if (!cvText.trim()) {
        toast('Could not extract text from the PDF. Try a different file.', 'error')
        setIsLoading(false)
        return
      }

      // 2. Call Gemini
      const result = await analyzeCV(cvText, jobDescription)

      // 3. Update UI
      setMatchPercent(result.matchPercent)
      setMatchedKeywords(result.matchedKeywords)
      setMissingKeywords(result.missingKeywords)
      setSummary(result.summary)
      setHasAnalyzed(true)

      // 4. Persist to history
      addRecord({
        jobSnippet: jobDescription.slice(0, 120),
        fileName: file.name,
        matchPercent: result.matchPercent,
        matchedKeywords: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        summary: result.summary,
      })
    } catch (err: any) {
      if (err?.message === 'NO_API_KEY') {
        toast('No Gemini API key found. Add it in Settings.', 'error')
      } else {
        toast(`Analysis failed: ${err?.message ?? 'Unknown error'}`, 'error')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  isLoading={isLoading}
                  hasAnalyzed={hasAnalyzed}
                  matchPercent={matchPercent}
                  missingKeywords={missingKeywords}
                  matchedKeywords={matchedKeywords}
                  summary={summary}
                  onAnalyze={handleAnalyze}
                />
              }
            />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/uploads" element={<UploadsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}

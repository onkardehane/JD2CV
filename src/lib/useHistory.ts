import { useState, useCallback } from 'react'

export interface AnalysisRecord {
  id: string
  date: string
  jobSnippet: string
  fileName: string
  matchPercent: number
  matchedKeywords: string[]
  missingKeywords: string[]
  summary: string
}

const STORAGE_KEY = 'cv_maker_history'
const MAX_RECORDS = 50

function load(): AnalysisRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(records: AnalysisRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)))
}

export function useHistory() {
  const [history, setHistory] = useState<AnalysisRecord[]>(load)

  const addRecord = useCallback((record: Omit<AnalysisRecord, 'id' | 'date'>) => {
    const next: AnalysisRecord = {
      ...record,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    }
    setHistory(prev => {
      const updated = [next, ...prev].slice(0, MAX_RECORDS)
      save(updated)
      return updated
    })
    return next.id
  }, [])

  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setHistory([])
  }, [])

  return { history, addRecord, clearHistory }
}

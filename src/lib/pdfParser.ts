import * as pdfjsLib from 'pdfjs-dist'

// Use the CDN worker that exactly matches the installed pdfjs-dist version
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

export async function extractTextFromPDF(file: File): Promise<string> {
  // Read as ArrayBuffer first — avoids the ReadableStream.values() unavailability in some browsers
  const arrayBuffer = await file.arrayBuffer()

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    disableRange: true,       // don't use range requests
    disableStream: true,      // disable streaming — prevents the readableStream error
    disableAutoFetch: true,   // fetch everything at once via ArrayBuffer above
  }).promise

  const pages: string[] = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const text = content.items
      .map((item: any) => item.str)
      .join(' ')
    pages.push(text)
  }

  return pages.join('\n\n')
}


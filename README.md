# JD2CV - AI CV Tailor 🎯

JD2CV is an AI-powered SaaS tool built to automatically analyze your Master CV against any Job Description (JD). It uses Advanced Large Language Models (like Google Gemini and NVIDIA NIM) to identify missing requirements, highlight matched keywords, and give you a precise match percentage before you apply.

![Dashboard Preview](./public/screenshots/dashboard.png)

## 🚀 Features

- **Instant AI Analysis**: Paste a Job Description and drop your CV to instantly see your fit.
- **Client-Side PDF Extraction**: Reads your CV locally using `pdfjs-dist` (no backend storage required, highly private).
- **Dual AI Providers**: Support for **Google Gemini** (1.5 Flash, 2.0 Flash, 2.0 Flash Lite) and **NVIDIA NIM** (Llama 3, Mistral, Gemma 3).
- **Smart Quota Handling**: Automatically falls back through free-tier models to bypass rate limits.
- **Analysis History**: Keeps track of your past matches using local storage.
- **Beautiful UI**: Modern, glassmorphism design built using Tailwind CSS, Framer Motion, and Shadcn UI.

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, TypeScript
- **Styling**: Tailwind CSS, PostCSS, Framer Motion
- **UI Components**: Lucide React (Icons), `react-pdf` (Browser PDF Viewer)
- **PDF Parsing**: `pdfjs-dist` (Client-side text extraction)
- **Routing**: React Router DOM (v6)
- **AI Integrations**: Native fetch implementations for Gemini REST API & NVIDIA NIM (OpenAI-compatible)

## 📐 Architecture Design

```mermaid
graph TD
    A[User Interface] -->|Uploads PDF| B(PDF.js Text Extractor)
    A -->|Pastes JD| C(Job Description String)
    B --> D[AI Client Wrapper]
    C --> D
    
    D -->|Format Prompt| E{Provider Selected?}
    
    E -->|NVIDIA NIM| F[NVIDIA Chat Completions API]
    E -->|Google Gemini| G[Gemini GenerateContent API]
    
    F -.->|JSON Response| H[Parse & Validate Output]
    G -.->|JSON Response| H
    
    H --> I[Dashboard UI]
    H --> J[(Local Storage History)]
    
    I -->|Match %| K(Circular Progress)
    I -->|Keywords| L(Chips Array)
    I -->|Summary| M(Text Block)
```

## 📸 Screenshots

| Match Analysis | Settings & Providers |
| :---: | :---: |
| ![Dashboard](./public/screenshots/dashboard.png) | ![Settings](./public/screenshots/settings.png) |

| History Tracking |
| :---: |
| ![History](./public/screenshots/history.png) |

## 💻 Getting Started

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/yourusername/JD2CV.git
cd JD2CV
\`\`\`

### 2. Install dependencies
\`\`\`bash
npm install
\`\`\`

### 3. Start the development server
\`\`\`bash
npm run dev
\`\`\`

### 4. Provide an API Key
You have two options to run the AI engine:
- **Google Gemini**: Get a free API key from [Google AI Studio](https://aistudio.google.com/) (`AIza...`)
- **NVIDIA NIM**: Get a free API key from [NVIDIA Build](https://build.nvidia.com/) (`nvapi-...`)

Once running, navigate to the **Settings** page within the app, select your preferred provider, and paste your API key. Keys are securely stored only in your local browser storage.

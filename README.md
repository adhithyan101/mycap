# mycap.

**Every picture deserves a caption.**

MyCap is an AI-powered image caption generator built with React, Vite, TypeScript, Tailwind CSS, and a Vercel-compatible `/api/generate` serverless endpoint powered by the official `@google/genai` SDK.

## Features

- Upload JPG, JPEG, PNG, or WebP photos (up to 10 MB original file size, automatically resized/compressed client-side when needed so the encoded request remains below 4 MB).
- **Auto** mode (AI selects fitting styles from the image) and **Custom** mode across 12 caption styles with **Mixed** or **Blended** combinations.
- Supports **English**, **Malayalam**, and **Manglish**, **Short / Medium / Long** length targets, **5 / 10 / 15 / 20** caption counts, emoji/hashtag toggles, and optional custom instructions.
- Structured JSON responses from Gemini with individual copy, Copy all, and Regenerate controls.

## Environment Configuration

1. Copy `.env.example` to `.env.local` in the project root:

   ```bash
   cp .env.example .env.local
   ```

2. Add your Google Gemini Developer API key (from [Google AI Studio](https://aistudio.google.com/)) and model identifier to `.env.local`:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```

   - `GEMINI_API_KEY` is read strictly on the server (`/api/generate`). Never prefix it with `VITE_` or expose it in client code.
   - `GEMINI_MODEL` defaults to `gemini-3.1-flash-lite` (a free-tier, vision-capable Gemini Flash-Lite model) and can be changed to any supported vision model such as `gemini-3.5-flash-lite`.
   - `.env` and `.env.*` (except `.env.example`) are excluded from Git via `.gitignore`.

## Running Locally

Install dependencies and start the Vite development server (which mounts `/api/generate` locally using your `.env.local` values):

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

Alternatively, if you have the Vercel CLI installed, you can emulate the full Vercel runtime locally:

```bash
vercel dev
```

## Testing Real Caption Generation

1. Ensure `.env.local` contains a valid `GEMINI_API_KEY` and `GEMINI_MODEL` (e.g. `gemini-3.1-flash-lite`).
2. Start the app with `npm run dev` (or `vercel dev`).
3. Upload a JPG, PNG, or WebP image in the left panel.
4. Choose **Auto** or **Custom** preferences, language, length, and count.
5. Click **Generate captions** and verify that `/api/generate` returns HTTP `200` with image-relevant captions.

## Deploying to Vercel (Hobby Plan)

1. Push your repository to GitHub (confirm `.env.local` is not tracked).
2. Import the project in Vercel (Framework Preset: **Vite**).
3. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio API key
   - `GEMINI_MODEL` = `gemini-3.1-flash-lite` (or another supported free-tier vision model)
4. Deploy. Vercel automatically serves the Vite frontend from `dist/` and deploys `api/generate.ts` as a serverless function at `/api/generate`.

## Scripts

- `npm run dev` — Start Vite dev server with local `/api/generate` middleware
- `npm run build` — Run TypeScript project build (`tsc -b`) and Vite production bundle
- `npm run lint` — Run `oxlint`

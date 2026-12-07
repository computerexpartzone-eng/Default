# Porichoy Scan — Bangladesh NID & Birth Certificate AI Scanner

An **online-only** web application powered by **Gemini Vision AI** (`gemini-4-hydrogen` via `@google/genai`) for recognizing and extracting structured Bangla and English fields from:

1. **Bangladesh National ID (NID) — Front Side Only** (Smart Card & Laminated NID)
2. **Bangladesh Birth Registration Certificate** (জন্ম নিবন্ধন সনদ / BDRIS)

## Key Architectural Guarantees

- **Online-Only Recognition**: Requires an active internet connection. Contains no offline OCR engine (no Tesseract.js) and no offline fallback.
- **Zero Permanent Storage**: No database (no Firebase, Supabase, PostgreSQL, or Cloud SQL) and no browser `localStorage` or `indexedDB` persistence. Uploaded images and extracted citizen data exist only in temporary memory during the active session.
- **Secure Backend Proxy**: All Gemini API calls execute server-side through **Netlify Functions** (`netlify/functions/recognize.ts`) in production and Express (`server.ts`) in local development. `GEMINI_API_KEY` is never exposed in frontend bundles or GitHub.
- **Mobile & Desktop Ready**: Responsive layout with rear-camera capture (`capture="environment"`) for Android phones and drag-and-drop image upload for desktop browsers.

---

## Project Structure

```text
├── index.html
├── metadata.json
├── netlify.toml                     # Netlify build, Functions, and /api/* redirects
├── netlify/
│   └── functions/
│       └── recognize.ts             # Serverless Netlify Function calling Gemini Vision AI
├── package.json
├── server.ts                        # Local Express + Vite server (port 3000)
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── components/
│   │   ├── DeployGuideModal.tsx
│   │   ├── DocumentGuideGraphic.tsx
│   │   ├── Header.tsx
│   │   ├── PrivacySection.tsx
│   │   ├── ResultsPanel.tsx
│   │   ├── SupportedDocsSection.tsx
│   │   └── UploadPanel.tsx
│   ├── server/
│   │   └── documentRecognizer.ts    # @google/genai Gemini Vision recognition & schema
│   ├── types/
│   │   └── document.ts
│   └── utils/
│       ├── documentValidation.ts
│       ├── documentValidation.test.ts
│       └── imageProcessor.ts
└── tsconfig.json
```

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (ignored by Git) based on `.env.example`:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```
3. Run unit tests:
   ```bash
   npm test
   ```
4. Start the local full-stack development server on port 3000:
   ```bash
   npm run dev
   ```

---

## Step-by-Step GitHub Upload Instructions

1. Verify that `.env` is **not** staged (`.gitignore` already excludes `.env*` while keeping `.env.example`).
2. Create a new empty repository on [GitHub](https://github.com/new) (for example, `porichoy-scan`). Do **not** initialize with an extra README or license if pushing an existing project.
3. Run the following commands from the project root folder:
   ```bash
   git init
   git add .
   git status   # Confirm .env is NOT listed
   git commit -m "Initial commit: Porichoy Scan BD Document AI"
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/porichoy-scan.git
   git push -u origin main
   ```

---

## Step-by-Step GitHub-to-Netlify Deployment Instructions

1. Sign in to [Netlify](https://app.netlify.com/).
2. Click **Add new site** &rarr; **Import an existing project**.
3. Choose **Deploy with GitHub** and authorize Netlify to access your repository.
4. Select your `porichoy-scan` repository.
5. Verify the build settings (automatically detected from `netlify.toml`):
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
6. Click **Deploy site** (or configure environment variables first under **Add environment variables** before deploying).

---

## Environment Variable Setup in Netlify

Your Gemini API key must be stored exclusively in Netlify Environment Variables:

1. In your Netlify site dashboard, open **Site configuration** &rarr; **Environment variables**.
2. Click **Add a variable** &rarr; **Add a single variable**.
3. Set:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Your Gemini API key from Google AI Studio
   - **Scopes**: Enable **Functions** (and **Builds** / **All scopes** as needed; never prefix with `VITE_`).
4. Click **Create variable**.
5. Go to **Deploys** &rarr; **Trigger deploy** &rarr; **Clear cache and deploy site** so the Netlify Function picks up the new `GEMINI_API_KEY`.
6. Test the deployed Netlify URL (`https://<your-site>.netlify.app`) by uploading a Bangladesh NID front-side image or Birth Registration Certificate.

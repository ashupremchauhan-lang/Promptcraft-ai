# PromptCraft AI

An interactive prompt-engineering learning lab powered by Google's Gemini API.

## Features
- Six techniques: Zero-Shot, One-Shot, Few-Shot, Step-by-Step, Role-Based, and Context-Based prompting.
- Prompt optimizer with editable result.
- Generate a model response from the improved prompt.
- Example library, copy controls, and clear error states.
- Server-side Gemini calls; the API key is never sent to the browser.
- Responsive layout for desktop and mobile.

## Run locally
1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env.local`.
3. Add your Google AI Studio key to `GEMINI_API_KEY`.
4. Run `npm install` and `npm run dev`.
5. Open http://localhost:3000.

## Environment variables
- `GEMINI_API_KEY` — required, server-side only.
- `GEMINI_MODEL` — optional; defaults to `gemini-3.8-flash`.
- `GEMINI_FALLBACK_MODEL` — optional; defaults to `gemini-3.5-flash-lite`.

The API routes use Google's Generative Language REST API directly, with request timeouts and a fallback model for transient/model-availability errors. A fallback cannot bypass account quota or billing restrictions.

## Deploy
Import this repository into Vercel, set the project root to the repository root, and add `GEMINI_API_KEY` to Production and Preview environment variables before deploying.

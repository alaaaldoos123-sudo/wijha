# AGENTS.md — Engineering Guidelines for Wijha (وجهة)

## Project Overview
"وجهة" (Wijha) is a zero-cost, stateless, Arabic-first (RTL) academic guidance and university admission analytics platform for Syrian high school graduates.

## Strict Architectural Rules
1. **No SQL / No Auth (MVP):** Do NOT add Prisma, Supabase, PostgreSQL, or user authentication. All major data is stored as static JSON files in `/data` and validated at build time via Zod.
2. **Client-Heavy Processing:** Statistical acceptance probability calculations (`src/lib/scoring.ts`), filtering, up to 3-major side-by-side comparison, wishlist management, and exports must run 100% client-side.
3. **Context-Locked RAG:** The `/api/v1/chat` endpoint accepts ONLY `{ major_id, message, history }`. Never trust major data sent from the client; always read `/data/profiles/{major_id}.json` on the server and instruct the LLM to answer strictly from that JSON.
4. **LLM Failover & Caching:** Use Gemini 2.5 Flash as primary LLM with automatic fallback to Groq (Llama 3.3 70B). Cache frequent Q&A and enforce IP rate-limiting via Upstash Redis.
5. **Arabic RTL & Export:** Maintain `dir="rtl"` and `lang="ar"` globally. Use CSS `@media print` for Arabic PDF export (avoid `jsPDF` due to Arabic glyph breaking) and `html-to-image` for PNG cards.

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript (Strict Mode)
- **Styling:** Tailwind CSS + Shadcn/UI
- **Validation:** Zod
- **AI & Cache:** `@google/generative-ai`, `groq-sdk`, `@upstash/redis`, `@upstash/ratelimit`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

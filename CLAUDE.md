# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev          # Next.js dev server on http://localhost:3000 (also the "dev" entry in .claude/launch.json)
npm run build        # production build (also the type check; there is no separate tsc script)
npm run lint         # eslint (flat config: next core-web-vitals + typescript)

npm run db:generate  # drizzle-kit: generate SQL migration in drizzle/ from src/db/schema.ts
npm run db:migrate   # apply migrations in drizzle/ to DATABASE_URL
npm run db:push      # push schema directly without a migration file
npm run db:studio    # Drizzle Studio
```

There is no test framework set up.

## Stack notes

- **Next.js 16.5 / React 19.3** — newer than most training data. Per AGENTS.md, read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. `next.config.ts` enables `cacheComponents` and `partialPrefetching`.
- **Tailwind CSS v4** is wired through Turbopack (`@tailwindcss/turbopack` loader rule in `next.config.ts`), not PostCSS. There is no `tailwind.config`: theme tokens live in `@theme inline` in `src/app/globals.css`.
- Design tokens are `brand-*` colors (navy, green, ink, body, muted, line, input, surface, tag) matching the bmport.com look; use them rather than raw hex values. Font is Pretendard (imported from the `pretendard` package in `globals.css`).
- Path alias `@/*` → `src/*`.

## Architecture

A single-page landing site whose main feature is a contact form that stores inquiries in Supabase Postgres.

- `src/app/page.tsx` renders the contact section; `src/components/ContactForm.tsx` is the client component.
- The form submits through the server action `submitInquiry` in `src/app/actions.ts`, driven by `useActionState`. It returns an `InquiryFormState` (`status`, form-level `message`, per-field `fieldErrors`) that the form renders.
- Validation runs on both sides; the server re-validates everything. The phone country is looked up by ISO code in `COUNTRY_CODES` (`src/components/countryCodes.ts`, shared by client and server) rather than trusting a client-sent dial code. If the phone number is blank, the country/dial-code columns are stored as null.
- `src/db/index.ts` creates the Drizzle client over `postgres-js` with `prepare: false` (required by the Supabase transaction-mode pooler on port 6543) and throws at import if `DATABASE_URL` is missing. Import `db` only from server code.
- `src/db/schema.ts` defines the `inquiries` table; its columns mirror the form field names 1:1 and the length limits match the server-side validation in `actions.ts`. Keep the three (form, action, schema) in sync, and generate a migration into `drizzle/` when the schema changes.
- `drizzle.config.ts` loads `.env` via `@next/env`, so drizzle-kit sees the same `DATABASE_URL` as Next.js. Copy `.env.example` to `.env` and fill in the password.

## Conventions

- All user-facing text is bilingual, English first then Korean (e.g. `"Please enter your name. / 이름을 입력해 주세요."`, or the `Label`/`Bilingual` helpers in `ContactForm.tsx`). `<html lang="ko">`.
- Code comments are written in Korean.

## Other

`docs/` holds a draft Korean PRD (`PRD-사내통합관리.md`) for a separate internal management program (work logs, research notes, product and buyer history); it is not implemented in this codebase.

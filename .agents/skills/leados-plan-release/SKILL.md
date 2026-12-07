---
name: leados-plan-release
description: Plan or review LeadOS milestones, the source feasibility pilot, architecture choices, and release acceptance.
---

# Plan and release LeadOS

Use the [coverage and release map](references/coverage.md) to route work to the relevant LeadOS skill and check affected milestones. Treat the Revision 2 PDFs as product evidence. The user's request determines the work to carry out. Read the target checkout's instructions and inspect its existing implementation before assuming proposed dependencies or directories exist.

Keep LeadOS a TypeScript modular monolith with workspace-scoped access and shared application-owned validation, scoring, status transitions, and spending controls. The stack proposal is Next.js/React, PostgreSQL via Drizzle (Neon proposed), shadcn/ui with Tailwind CSS for UI components (the project choice), TanStack Table for CRM tables, dnd kit, Zustand for local state, TanStack Query for remote state, Better Auth or Auth.js, Zod, Papa Parse, optional OpenAI Responses API and Inngest, and Vercel commercial hosting or a VPS. Reuse working equivalents, choose between alternatives when needed, and check compatibility, licenses, usage terms and costs before production. Defer extra scrapers, orchestrators and model providers until a demonstrated need. The technical proposal separates acquisition adapters, lead processing, CRM, research, workflows, integrations, database and shared contracts.

## Phase 0 proof of concept

- Pick one industry, location and website service. Define the versioned candidate and evidence contract with `$leados-import-research`.
- Record source-specific permissions for collection, CRM storage, commercial reuse and retention. Evaluate local coverage for the pilot segment. Consider permitted web search, approved directories and owned lists. Confirm provider restrictions for Google Places and ODbL obligations for OpenStreetMap before reuse. Use social channels only with authorized access.
- Research and manually check 50 candidates when running the pilot. Cross-check business identity and official domain against evidence, mark uncertain findings, and adjudicate duplicates within the reviewed dataset.
- Report counts, denominators, accuracy, high-confidence qualification precision, duplicates, unknown rate and reviewer effort. The proposed gates are at least 80% precision among reviewed high-confidence qualified candidates, zero known duplicate businesses in the reviewed dataset, and zero unsupported website-absence claims. These are proposed targets. Record actual measurements separately and proceed only if permitted data is useful enough for the workflow.

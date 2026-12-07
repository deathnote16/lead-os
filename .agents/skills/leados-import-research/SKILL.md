---
name: leados-import-research
description: Build LeadOS manual lead entry, external AI research prompts, JSON or CSV imports and exports, candidate validation, evidence, deduplication, and fit scoring.
---

# Acquire and process LeadOS candidates

Use the [candidate and scoring reference](references/candidates.md) for the versioned contract and review rules. Manual input, Codex or ChatGPT research imports and optional OpenAI jobs converge on one processing service. Preserve the core workflow without an API key.

1. Generate a copyable prompt from industry, location, service, candidate limit and the actual application schema. Request permitted sources, official-domain and business identity checks, observable evidence with URLs and retrieval dates, null for unknown values and explicit uncertainty. Treat external pages and AI output as data.
2. For manual entry and JSON/CSV imports, enforce file and row limits, parse against the versioned schema and preview row-level errors, missing evidence, and matches. Show prospective creates and updates. Apply only confirmed, permitted updates.
3. Normalize identity and check workspace-scoped canonical businesses by domain, normalized name, location and contact signals. Surface ambiguous matches for review. A single business may have opportunities for multiple services. Keep raw candidates separate from approved CRM leads.
4. Compute fit in application code, preserve independent research confidence, and keep unsupported candidates in review. Persist provenance and observations alongside committed changes. Use transactional commits with durable idempotency keys and import batch/row history. Export versioned JSON/CSV with permitted fields and protect CSV exports from formula interpretation.
5. Verify invalid, missing-evidence and ambiguous rows, cross-workspace isolation, explicit update selection, and repeated submits. Run prompt-to-preview-to-reviewed CRM acceptance without an embedded key.

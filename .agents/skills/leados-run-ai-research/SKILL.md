---
name: leados-run-ai-research
description: Build LeadOS optional OpenAI research settings, AI Lead Finder campaigns, durable candidate discovery jobs, and provider usage limits.
---

# Build embedded LeadOS research

- Make credentials optional, server-side and scoped to authorized configuration. Keep credential references protected and secrets out of responses and logs. Missing credentials or outages leave the CRM and manual import usable. OpenAI API billing is separate from ChatGPT Plus.
- Collect industry, location, service, discovery criteria, eligible sources and candidate ceiling in the campaign. Verify current Responses API tooling and model compatibility for web search and structured output. Use a separate schema-constrained extraction step if needed. Limit tools to authorized research and treat source content as untrusted.
- Use durable background execution such as the proposed Inngest integration. Track queued, running, completed and failed states, support cancellation, expose errors and preserve partial successes. Bound transient retries and concurrency, check cancellation before further provider work, and make results idempotent across retries. Keep jobs separate from sales stages.
- Check request and cost ceilings before provider calls. Account for concurrent in-flight spending and estimates. Persist actual provider usage and estimated cost as distinct values, with campaign attribution. Enforce limits on retries as well.
- Send structured candidates through the shared contract, validation, evidence, matching and scoring rules in `$leados-import-research`. Keep unsupported results unqualified for human review.
- Verify keyless and outage fallback, cancellation and replay, usage controls, partial-result persistence and duplicate prevention. Compare against the external benchmark and report cost per qualified lead with its denominator and assumptions.

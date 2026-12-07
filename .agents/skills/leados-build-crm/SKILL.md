---
name: leados-build-crm
description: Build LeadOS workspace authorization, lead directory and profiles, CRM pipelines, activities, dashboard metrics, and evidence-based pitch drafts.
---

# Build the LeadOS CRM

- Scope business, contact, lead, deal, evidence, activity and status-history operations to an authorized workspace membership. Check permissions server side across detail reads, filters, bulk mutations, exports and aggregate queries. Reuse candidate processing for lead intake.
- Provide a spreadsheet-style directory with search, filtering, sorting, inspection and relevant bulk operations. A profile shows business details, website assessment, evidence, allowed contact channels and notes. Keep business identity separate from service opportunities.
- Support stage changes through a status control or Kanban. Use the documented progression of New Lead, Qualified, Contacted, Interested, Meeting, Proposal, Closed Won and Completed. Support Closed Lost as an alternate outcome. Record stages and history together. Closed Won records the sales outcome and Completed records delivery. Campaign/job state is separate.
- Log calls, manually sent messages, meetings, follow-ups and next actions. Derive dashboard lead counts and pipeline metrics from stored, workspace-scoped data.
- Support editable factual pitches and externally generated draft import. Optional API drafting can use approved lead evidence through configured server-side credentials. Carry uncertainty into drafts. MVP 1 outreach is drafted here and sent by users outside LeadOS.
- Verify workspace isolation, stored metric reconciliation, preserved stage history, and an end-to-end external research-to-lead-to-draft workflow with no OpenAI key.

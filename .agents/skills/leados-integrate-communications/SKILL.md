---
name: leados-integrate-communications
description: Build LeadOS MVP 2 Gmail, Calendar, Meet, Drive, Docs, supported Messenger, unified inbox, reply assistance, and approved follow-up.
---

# Integrate LeadOS communications

1. Before implementation, verify current provider requirements for OAuth scopes, app review, sending policies, consent and messaging windows with primary provider documentation. Record channel eligibility and source of authorization. Support only permitted business conversations in Messenger. Keep manual logging available when integrations are delayed or revoked.
2. Scope provider accounts, conversations, messages, meetings and documents to authorized workspaces. Request the minimum needed OAuth access, protect credentials and handle token expiry, revocation and disconnects. Scope access to permitted Drive files and Docs used for proposals and client work.
3. Sync Gmail threads and replies and supported Messenger conversations into a unified inbox linked to CRM records. Preserve provider identity, deduplicate inbound events and avoid guessing CRM links when signals are ambiguous. Offer reviewable reply drafts and suggested engagement classification.
4. Support Calendar meeting creation and supported Meet links with user approval. Offer reminders and approved eligible sends. Recheck current eligibility, consent where applicable, channel windows and suppression at send time, including retries and queued work. Honor opt-outs across outreach paths. Keep approval bound to the intended recipients and content, and reconcile ambiguous send outcomes before retrying.
5. Validate with stub providers or authorized test accounts. Exercise revocation, duplicate events, expired messaging windows, conflicting CRM links, opt-outs after queueing, and repeated send attempts. Use live external actions only with applicable user authorization.

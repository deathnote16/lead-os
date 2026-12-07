# Lead candidate contract and scoring

Revision 2 Tech Stack page 3 illustrates the following wire fields. Match the implemented schema across the prompt, preview, parser, API and export. The proposal leaves exact enums, envelope and evidence structure to implementation. Document those decisions and validate schema version and allowed values.

| Fields | Meaning |
| --- | --- |
| `schema_version`, `business_name`, `industry`, `location` | Version 1.0 and business identifiers for review and matching. |
| `website_url`, `website_status`, `facebook_url` | Official domain or null, website classification, and allowed social URL or null. |
| `public_business_email`, `public_business_phone` | Permitted public business contact data or null. |
| `potential_service`, `opportunity_summary` | Candidate service and factual, evidence-based observation. |
| `source_urls`, `research_confidence`, `researched_at` | Provenance, confidence and research date. Preserve evidence URL, observation, retrieval date and confidence at persistence. |

Cross-check identity before attributing any domain or site condition. Use only permitted sources and minimize collected personal data. Classify findings as no website found/social only, broken/outdated, poor mobile experience, missing booking/ordering where relevant, healthy or unverified. Preserve the distinction between an unsuccessful search and verified facts. Empty or insufficient evidence goes to review. Retain provenance even when a factual observation changes.

| Fit factor | Maximum points |
| --- | ---: |
| Website opportunity | 35 |
| Business activity | 20 |
| Service relevance | 20 |
| Contact availability | 15 |
| Commercial potential | 10 |

The proposed thresholds are 80â€“100 high, 60â€“79 medium and below 60 low. Keep scoring deterministic and document the factor rules. Research confidence reflects evidence quality and engagement reflects observed behavior. Fit score provides neither customer intent nor budget. Use the same matching and scoring for manual, file and embedded API acquisition.

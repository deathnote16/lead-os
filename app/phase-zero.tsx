"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, FlaskConical, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  approved, duplicateMatches, emptyPilot, maxImportBytes, measurePilot, parseCandidates, permittedEvidence, permittedUrls,
  pilotSchema, pilotSize, researchPrompt, reviewSchema, segmentSchema, sourceSchema, websiteStatuses, webUrl,
  type Candidate, type Review, type Segment, type Source,
} from "@/lib/phase-zero";

const storageKey = "leados.phase-zero.v1";
const control = "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
type View = "leads" | "review" | "sources" | "benchmark";

const subscribe = () => () => {};
const percentage = (value: number | null) => value === null ? "—" : `${(value * 100).toFixed(1)}%`;

function loadPilot() {
  try {
    const parsed = pilotSchema.safeParse(JSON.parse(localStorage.getItem(storageKey) ?? "null"));
    if (parsed.success) return parsed.data;
  } catch {
    // An unavailable browser store still allows a temporary session.
  }
  return emptyPilot;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <h2 id={id === "acquisition" ? undefined : "active-step-heading"} tabIndex={-1} className="mb-4 text-xl font-semibold tracking-tight outline-none sm:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-medium">{label}{children}</label>;
}

function SourceForm({ sources, onSave }: { sources: Source[]; onSave: (source: Source) => void }) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const result = sourceSchema.safeParse({
      scope: fields.get("scope"),
      basis: fields.get("basis"),
      collection: fields.has("collection"),
      storage: fields.has("storage"),
      commercial: fields.has("commercial"),
      retention: fields.get("retention"),
      coverage: fields.get("coverage"),
    });
    if (!result.success) {
      setError(result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" · "));
      return;
    }
    if (sources.length >= 30 && !sources.some((source) => source.scope === result.data.scope)) {
      setError("The pilot supports up to 30 source scopes.");
      return;
    }
    onSave(result.data);
    setError("");
    form.reset();
  }
  return (
    <form className="mt-4 space-y-3" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Where will you research?"><input className={control} name="scope" type="url" placeholder="https://example.org/directory" required /></Field>
        <Field label="Link that explains what is allowed"><input className={control} name="basis" type="url" required /></Field>
        <Field label="How long can you keep the data?"><input className={control} name="retention" maxLength={500} required /></Field>
        <Field label="What businesses does this source cover?"><input className={control} name="coverage" maxLength={500} required /></Field>
      </div>
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="mb-2 font-medium">Check the uses you have confirmed</legend>
        <label><input className="mr-2 accent-teal-700" type="checkbox" name="collection" />Collection</label>
        <label><input className="mr-2 accent-teal-700" type="checkbox" name="storage" />CRM storage</label>
        <label><input className="mr-2 accent-teal-700" type="checkbox" name="commercial" />Commercial reuse</label>
      </fieldset>
      <p className="text-xs text-muted-foreground">Enter the same source URL again to update its decision. Follow the source’s retention terms for saved data and exports.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit">Save source</Button>
    </form>
  );
}

function ReviewForm({ candidate, previous, matches, permitted, isDemo, onSave }: {
  candidate: Candidate; previous?: Review; matches: string[]; permitted: boolean; isDemo: boolean; onSave: (review: Review) => void;
}) {
  const [message, setMessage] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const result = reviewSchema.safeParse({
      status: fields.get("status"), outcome: fields.get("outcome"),
      evidenceConfirmed: fields.get("confirmed") === "yes", duplicate: fields.get("duplicate") === "yes",
      minutes: Number(fields.get("minutes")), notes: fields.get("notes"),
    });
    if (!result.success) {
      setMessage("Enter all review fields and a positive review time of up to 600 minutes.");
    } else if (result.data.outcome === "qualified" &&
      (!permitted || !result.data.evidenceConfirmed || result.data.duplicate ||
        result.data.status === "unverified" || result.data.status === "healthy")) {
      setMessage("Qualification requires cleared and verified evidence, a website opportunity, and a distinct business.");
    } else {
      onSave(result.data);
      setMessage("Review saved.");
    }
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">{candidate.opportunity_summary}</p>
      <dl className="my-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <div><dt className="inline font-medium">AI classification </dt><dd className="inline">{websiteStatuses[candidate.website_status]}</dd></div>
        <div><dt className="inline font-medium">Confidence </dt><dd className="inline capitalize">{candidate.research_confidence}</dd></div>
        <div><dt className="inline font-medium">Researched </dt><dd className="inline">{candidate.researched_at}</dd></div>
      </dl>
      {!isDemo && candidate.website_url && <a className="mb-3 inline-block text-sm text-teal-800 underline" href={candidate.website_url} target="_blank" rel="noreferrer">Open claimed official website</a>}
      <ul className="space-y-2 text-sm">
        {candidate.evidence.map((item, index) => (
          <li key={index} className="rounded-lg bg-muted px-3 py-2">
            <p>{item.observation}</p>
            {!isDemo && <a className="break-all text-teal-800 underline" href={item.url} target="_blank" rel="noreferrer">{item.url}</a>}
            <span className="ml-2 text-muted-foreground">{item.retrieved_at}</span>
          </li>
        ))}
      </ul>
      {!permitted && <p className="my-2 text-sm text-amber-800">Evidence is missing or a source is outside the approved scope.</p>}
      {!!matches.length && <p className="my-2 text-sm text-amber-800">Check possible duplicates against {matches.join(", ")}.</p>}
      <form className="mt-4 space-y-3" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Verified website status"><select name="status" className={control} required defaultValue={previous?.status ?? ""}>
            <option value="" disabled>Select status</option>
            {Object.entries(websiteStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></Field>
          <Field label="Website opportunity"><select name="outcome" className={control} required defaultValue={previous?.outcome ?? ""}>
            <option value="" disabled>Select outcome</option>
            <option value="qualified">Qualified</option><option value="not_qualified">Not qualified</option><option value="unknown">Unknown</option>
          </select></Field>
          <Field label="Identity and evidence verified?"><select name="confirmed" className={control} required defaultValue={previous ? (previous.evidenceConfirmed ? "yes" : "no") : ""}>
            <option value="" disabled>Select answer</option><option value="yes">Yes</option><option value="no">No</option>
          </select></Field>
          <Field label="Duplicate of another candidate?"><select name="duplicate" className={control} required defaultValue={previous ? (previous.duplicate ? "yes" : "no") : ""}>
            <option value="" disabled>Select answer</option><option value="no">No</option><option value="yes">Yes</option>
          </select></Field>
          <Field label="Review time in minutes"><input className={control} name="minutes" type="number" min="0.1" max="600" step="0.1" required defaultValue={previous?.minutes} /></Field>
        </div>
        <Field label="Review notes"><textarea className={control} name="notes" rows={2} required maxLength={1000} defaultValue={previous?.notes} /></Field>
        <div className="flex flex-wrap items-center gap-3"><Button type="submit">Save and continue <ArrowRight aria-hidden="true" /></Button><span role="status" className="text-sm text-muted-foreground">{message}</span></div>
      </form>
    </>
  );
}

function PilotWorkspace() {
  const [pilot, setPilot] = useState(loadPilot);
  const [draftSegment, setDraftSegment] = useState<Segment>(pilot.segment);
  const [notice, setNotice] = useState("");
  const [storageFailed, setStorageFailed] = useState(false);
  const [raw, setRaw] = useState("");
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [preview, setPreview] = useState<ReturnType<typeof parseCandidates> | null>(null);
  const [selected, setSelected] = useState(() => Math.max(0, pilot.candidates.findIndex((_, index) => !pilot.reviews[index])));
  const [view, setView] = useState<View>("leads");
  const [importOpen, setImportOpen] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [startingLink, setStartingLink] = useState("");
  const link = webUrl.safeParse(startingLink.trim());
  const draftBatch = pilot.candidates.some((candidate) => !permittedUrls(candidate, pilot.sources));
  const previewMatches = preview && !preview.errors.length ? duplicateMatches(preview.candidates) : [];
  const metrics = measurePilot(pilot);
  const matches = duplicateMatches(pilot.candidates);
  const active = pilot.candidates[selected];
  const prompt = researchPrompt(pilot.segment, pilot.sources, link.success ? link.data : undefined);

  useEffect(() => {
    if (draftBatch || isDemo) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pilot));
    } catch {
      // The storage event and download are separate from the review operation.
      queueMicrotask(() => setStorageFailed(true));
    }
  }, [pilot, draftBatch, isDemo]);

  function goTo(next: View) {
    setNotice("");
    setView(next);
    requestAnimationFrame(() => {
      document.getElementById("active-step-heading")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  function loadDemo() {
    const date = new Date().toISOString().slice(0, 10);
    const examples = [
      { name: "Juniper Dental Studio", status: "poor_mobile", note: "The sample mobile page requires horizontal scrolling." },
      { name: "Maple Dental Centre", status: "healthy", note: "The sample site lists services and has a visible booking link." },
      { name: "Harbor Smile Clinic", status: "unverified", note: "The sample directory entry has no website link." },
    ] as const;
    const candidates: Candidate[] = examples.map(({ name, status, note }, index) => {
      const evidenceUrl = `https://sample-clinic-${index + 1}.invalid/evidence`;
      return {
        schema_version: "1.0",
        business_name: name,
        industry: pilot.segment.industry,
        location: pilot.segment.location,
        potential_service: pilot.segment.service,
        website_url: status === "unverified" ? null : evidenceUrl,
        website_status: status,
        facebook_url: null,
        public_business_email: null,
        public_business_phone: null,
        opportunity_summary: note,
        source_urls: [evidenceUrl],
        evidence: [{ url: evidenceUrl, observation: "Fictional evidence for this demo.", retrieved_at: date }],
        research_confidence: status === "unverified" ? "low" : "medium",
        researched_at: date,
      };
    });
    setPilot({ ...pilot, candidates, reviews: {} });
    setIsDemo(true);
    setSelected(0);
    setImportOpen(false);
    setPreview(null);
  }

  function downloadReport() {
    const blob = new Blob([JSON.stringify({
      schema_version: "1.0", exported_at: new Date().toISOString(), segment: pilot.segment, source_decisions: pilot.sources,
      metrics, reviews: pilot.candidates.map((candidate, index) => ({
        row: index + 1, confidence: candidate.research_confidence, predicted_status: candidate.website_status,
        cleared_evidence: permittedEvidence(candidate, pilot.sources), review: pilot.reviews[index] ?? null,
      })),
    }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "leados-phase-zero-report.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function previewBatch() {
    const parsed = parseCandidates(raw, format, pilot.segment);
    if (parsed.errors.length) {
      setPreview(parsed);
      return;
    }
    for (const [index, candidate] of parsed.candidates.entries()) {
      if (candidate.public_business_email || candidate.public_business_phone) {
        parsed.errors.push(`Candidate ${index + 1} · Leave email and phone blank for this website pilot.`);
      }
    }
    setPreview(parsed);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Button variant="ghost" className="h-auto px-0 hover:bg-transparent" onClick={() => goTo("leads")}>
            <span className="grid size-9 place-items-center rounded-xl bg-teal-800 text-white"><Search className="size-4" aria-hidden="true" /></span>
            <span className="text-base font-semibold">LeadOS</span>
          </Button>
          <nav className="flex flex-wrap gap-1" aria-label="Pilot tools">
            <Button variant="ghost" size="lg" onClick={() => goTo("sources")}>Source permissions</Button>
            <Button variant="ghost" size="lg" onClick={() => goTo("benchmark")}>Pilot report</Button>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {storageFailed && <p role="alert" className="mb-3 text-sm text-amber-800">Browser storage is unavailable. Your changes only last until you leave this page.</p>}
        {view !== "leads" && <Button variant="ghost" className="mb-4" onClick={() => goTo("leads")}><ArrowLeft aria-hidden="true" /> Back to leads</Button>}
        {view === "sources" && <Section id="sources" title="Clear sources for the pilot">
              <p className="mb-4 text-sm text-slate-600">Record permission to collect, store and reuse evidence here when you’re ready to count a lead toward the pilot.</p>
              <details className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <summary className="cursor-pointer text-sm font-medium">{pilot.segment.industry} · {pilot.segment.location} · {pilot.segment.service} <span className="ml-1 text-teal-800">(edit)</span></summary>
              <form className="mt-3 space-y-3" onSubmit={(event) => {
                event.preventDefault();
                const result = segmentSchema.safeParse(draftSegment);
                if (result.success) {
                  const changed = result.data.industry !== pilot.segment.industry ||
                    result.data.location !== pilot.segment.location || result.data.service !== pilot.segment.service;
                  if (changed && pilot.sources.length &&
                    !window.confirm("Changing the pilot segment clears the current source decisions. Continue?")) return;
                  setPilot({ ...pilot, segment: result.data, sources: changed ? [] : pilot.sources });
                  setPreview(null);
                  setNotice("Pilot segment saved.");
                } else setNotice("Enter a valid industry, location and service.");
              }}>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["industry", "location", "service"] as const).map((field) => (
                    <Field key={field} label={field[0].toUpperCase() + field.slice(1)}>
                      <input className={control} required maxLength={300} disabled={!!pilot.candidates.length} value={draftSegment[field]} onChange={(event) => setDraftSegment({ ...draftSegment, [field]: event.target.value })} />
                    </Field>
                  ))}
                </div>
                <Button type="submit" variant="outline" disabled={!!pilot.candidates.length}>Save segment</Button>
                {pilot.candidates.length > 0 && <p className="text-xs text-muted-foreground">The segment is fixed after loading a batch.</p>}
              </form>
              </details>
              <div>
                <SourceForm sources={pilot.sources} onSave={(source) => {
                  const sources = [...pilot.sources.filter((item) => item.scope !== source.scope), source];
                  const batchLosesPermission = pilot.candidates.some((candidate) =>
                    permittedUrls(candidate, pilot.sources) && !permittedUrls(candidate, sources),
                  );
                  if (batchLosesPermission && !window.confirm("This permission change requires clearing the current batch and its reviews. Continue?")) return;
                  setPilot(batchLosesPermission ? { ...pilot, sources, candidates: [], reviews: {} } : { ...pilot, sources });
                  if (batchLosesPermission) { setSelected(0); setIsDemo(false); }
                  setPreview(null);
                  setNotice(approved(source) ? "Source cleared. LeadOS will recheck evidence against it." : "Decision saved. This source still needs clearance.");
                }} />
                {pilot.sources.length > 0 && <ul className="mt-4 space-y-2">
                  {pilot.sources.map((source) => <li key={source.scope} className="rounded-lg bg-muted px-3 py-2 text-sm">
                    <strong className="break-all">{source.scope}</strong> <span className="ml-1 text-muted-foreground">· {approved(source) ? "Approved" : "Not cleared"}</span>
                    <p>Collection {source.collection ? "✓" : "—"} · Storage {source.storage ? "✓" : "—"} · Commercial reuse {source.commercial ? "✓" : "—"}</p>
                    <p className="break-words">Retention: {source.retention} · Coverage: {source.coverage} · <a className="underline" href={source.basis} target="_blank" rel="noreferrer">Permission record</a></p>
                  </li>)}
                </ul>}
              </div>
              <p role="status" className="mt-3 text-sm text-slate-600">{notice}</p>
              <div className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">
                <Button size="lg" onClick={() => goTo("leads")}>Back to leads <ArrowRight aria-hidden="true" /></Button>
              </div>
            </Section>}

        {view === "leads" && <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 id="active-step-heading" tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none sm:text-4xl">Leads</h1>
              <p className="mt-2 text-sm text-slate-600">Review businesses from Codex or ChatGPT and see which ones need a closer look.</p>
            </div>
            <Button size="lg" onClick={() => setImportOpen(!importOpen)} aria-expanded={importOpen}><Upload aria-hidden="true" />{importOpen ? "Close import" : "Import leads"}</Button>
          </div>
          {importOpen && <div className="mb-5"><Section id="acquisition" title="Import research results">
              <p className="mb-4 text-sm text-slate-600">Paste the results from your agent or upload a JSON or CSV file.</p>
              <p className="mb-5 flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
                <span>{pilot.segment.industry} · {pilot.segment.location} · {pilot.segment.service}</span>
                <button type="button" className="font-medium text-teal-800 underline" onClick={() => goTo("sources")}>Edit pilot segment</button>
              </p>
              <details className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <summary className="cursor-pointer text-sm font-semibold">Build a request for Codex or ChatGPT</summary>
                <div className="mb-3 mt-3">
                  <Field label="Starting link (optional)"><input className={control} type="url" placeholder="Google search, Reddit thread, or directory" value={startingLink} onChange={(event) => setStartingLink(event.target.value)} /></Field>
                </div>
                {startingLink.trim() && !link.success && <p className="mb-2 text-sm text-destructive">Enter a valid HTTP or HTTPS link.</p>}
                <Button variant="outline" size="lg" disabled={!!startingLink.trim() && !link.success} onClick={async () => {
                  try { await navigator.clipboard.writeText(prompt); setNotice("Request copied. Paste it into Codex or ChatGPT."); }
                  catch { setNotice("Clipboard access failed. Copy the request from its preview."); }
                }}>Copy agent request</Button>
              <details className="mt-3 rounded-lg border border-slate-200 px-3 py-2">
                <summary className="cursor-pointer text-sm font-medium">Preview research prompt</summary>
                <pre className="mt-2 whitespace-pre-wrap break-words text-xs text-muted-foreground">{prompt}</pre>
              </details>
              </details>
              <div className="my-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                  <Field label="Format"><select className={control} value={format} onChange={(event) => {
                    setFormat(event.target.value === "csv" ? "csv" : "json"); setPreview(null);
                  }}><option value="json">JSON</option><option value="csv">CSV</option></select></Field>
                  <Field label="Upload batch"><input className={control} type="file" accept=".json,.csv" onChange={async (event) => {
                    const input = event.currentTarget;
                    const file = input.files?.[0];
                    input.value = "";
                    if (!file) return;
                    if (file.size > maxImportBytes) { setNotice("Choose a batch under 1 MB."); return; }
                    try {
                      setRaw(await file.text()); setFormat(file.name.toLowerCase().endsWith(".csv") ? "csv" : "json"); setPreview(null); setNotice("Batch loaded for validation.");
                    } catch { setNotice("Could not read the selected file."); }
                  }} /></Field>
                </div>
                {format === "csv" && <p className="text-xs text-muted-foreground">Use the prompt field names as headers. Quote JSON arrays in source_urls and evidence, and leave nullable fields blank.</p>}
                <Field label="Paste the agent’s results"><textarea name="candidates" placeholder="Paste the JSON array from ChatGPT or Codex" className={control + " font-mono"} rows={4} value={raw} onChange={(event) => {
                  setRaw(event.target.value); setPreview(null);
                }} /></Field>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" onClick={previewBatch} disabled={!raw.trim()}>Evaluate leads</Button>
                {preview && !preview.errors.length && <Button type="button" variant="outline" onClick={() => {
                  if (pilot.candidates.length && !isDemo && !window.confirm("Replace the current batch and its reviews?")) return;
                  setPilot({ ...pilot, candidates: preview.candidates, reviews: {} });
                  setSelected(0); setRaw(""); setPreview(null); setIsDemo(false); setImportOpen(false);
                }}>{pilot.candidates.length && !isDemo ? "Replace lead list" : "Add to lead list"} <ArrowRight aria-hidden="true" /></Button>}
              </div>
              <p role="status" className="mt-2 text-sm text-muted-foreground">{notice}</p>
              {preview && <div className="mt-3 rounded-lg border border-border p-3 text-sm">
                {preview.errors.length ? <ul className="max-h-52 space-y-1 overflow-auto text-destructive" role="alert">{preview.errors.map((error, index) => <li key={index}>{error}</li>)}</ul> :
                  <>
                    <p className="font-medium">{preview.candidates.length} leads evaluated</p>
                    <ul className="mt-2 divide-y divide-slate-200">
                      {preview.candidates.map((candidate, index) => <li key={index} className="space-y-1 py-2">
                        <p className="font-medium">{candidate.business_name}</p>
                        <p className="text-slate-600">
                          {websiteStatuses[candidate.website_status]} · {candidate.evidence.length} evidence {candidate.evidence.length === 1 ? "link" : "links"}
                          {previewMatches[index].length > 0 && " · Possible duplicate"}
                        </p>
                        {!permittedEvidence(candidate, pilot.sources) && <p className="text-amber-800">{candidate.evidence.length ? "Permission pending" : "Needs evidence"}</p>}
                      </li>)}
                    </ul>
                  </>}
              </div>}
          </Section></div>}
          <section aria-label="Lead list" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-semibold">{isDemo ? "Sample leads" : "Lead list"}</h2>
                {active && <p className="mt-1 text-xs text-slate-600">{pilot.candidates.length} leads · {metrics.reviewed} reviewed{isDemo ? " · Demo only" : draftBatch ? " · Draft in this tab" : ""}</p>}
              </div>
              {active && <Button variant="outline" onClick={() => {
                if (!isDemo && !window.confirm("Clear the current batch and its reviews?")) return;
                setPilot(draftBatch && !isDemo ? loadPilot() : { ...pilot, candidates: [], reviews: {} });
                setSelected(0);
                setIsDemo(false);
              }}>{isDemo ? "Exit demo" : draftBatch ? "Discard draft" : "Clear batch"}</Button>}
            </div>
            {active ? <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600"><tr>
                  <th scope="col" className="px-5 py-3 font-medium">Business</th>
                  <th scope="col" className="px-4 py-3 font-medium">Website finding</th>
                  <th scope="col" className="px-4 py-3 font-medium">Review</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Open lead</span></th>
                </tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {pilot.candidates.map((candidate, index) => {
                    const review = pilot.reviews[index];
                    return <tr key={index} className="hover:bg-slate-50">
                      <td className="px-5 py-3"><span className="font-medium">{candidate.business_name}</span><p className="mt-0.5 text-xs text-slate-500">{candidate.location}</p></td>
                      <td className="px-4 py-3 text-slate-700">{websiteStatuses[candidate.website_status]}{matches[index].length > 0 && <p className="mt-0.5 text-xs text-amber-800">Possible duplicate</p>}</td>
                      <td className="px-4 py-3"><span className={`rounded-md px-2 py-1 text-xs font-medium ${review ? "bg-teal-50 text-teal-900" : "bg-slate-100 text-slate-700"}`}>
                        {review ? { qualified: "Qualified", not_qualified: "Not qualified", unknown: "Unknown" }[review.outcome] : "To review"}
                      </span></td>
                      <td className="px-4 py-3 text-right"><Button variant="ghost" aria-label={`Open ${candidate.business_name}`} onClick={() => {
                        setSelected(index);
                        goTo("review");
                      }}>Open <ArrowRight aria-hidden="true" /></Button></td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div> : <div className="px-5 py-12 text-center">
              <h3 className="font-semibold">No leads to review yet</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">Import research results to start, or load three fictional leads to try the review flow.</p>
              <Button className="mt-4" variant="outline" size="lg" onClick={loadDemo}><FlaskConical aria-hidden="true" />Load sample leads</Button>
            </div>}
          </section>
        </>}

        {view === "review" && <Section id="review" title={active?.business_name ?? "Review a lead"}>
              {active ? <>
                {isDemo ? <p className="mb-3 rounded-lg bg-teal-50 p-3 text-sm text-teal-950">Sample lead. Your review stays in this demo.</p> : draftBatch && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Draft review. This batch stays in this tab until its source links are cleared. <button type="button" onClick={() => goTo("sources")} className="font-medium underline">Check source clearance</button></p>}
                <p className="mb-3 text-sm text-slate-600">Compare the research with the evidence. If you can’t confirm it, mark the opportunity unknown.</p>
                <div className="mb-4 flex flex-wrap items-end gap-2">
                  <div className="min-w-0 flex-1"><Field label="Candidate"><select className={control} value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
                    {pilot.candidates.map((item, index) => <option key={index} value={index}>{index + 1}. {item.business_name}{pilot.reviews[index] ? " (reviewed)" : ""}</option>)}
                  </select></Field></div>
                  <Button variant="outline" size="lg" onClick={() => setSelected(selected - 1)} disabled={!selected}>Previous</Button>
                  <Button variant="outline" size="lg" onClick={() => setSelected(selected + 1)} disabled={selected === pilot.candidates.length - 1}>Next</Button>
                </div>
                <ReviewForm key={selected} candidate={active} previous={pilot.reviews[selected]} isDemo={isDemo} permitted={isDemo ? active.website_status !== "unverified" : permittedEvidence(active, pilot.sources)}
                  matches={matches[selected].map((index) => `#${index + 1} ${pilot.candidates[index].business_name}`)}
                  onSave={(review) => {
                    const reviews: Record<string, Review> = { ...pilot.reviews, [selected]: review };
                    setPilot({ ...pilot, reviews });
                    const next = pilot.candidates.findIndex((_, index) => index > selected && !reviews[index]);
                    const remaining = next >= 0 ? next : pilot.candidates.findIndex((_, index) => !reviews[index]);
                    if (remaining >= 0) setSelected(remaining);
                    else goTo("leads");
                  }} />
              </> : <div className="space-y-3">
                <p className="text-sm text-slate-600">Import research results to start reviewing.</p>
                <Button onClick={() => { setImportOpen(true); goTo("leads"); }}>Go to import <ArrowRight aria-hidden="true" /></Button>
              </div>}
            </Section>}

            {view === "benchmark" && <Section id="benchmark" title="How did the research perform?">
              {isDemo ? <p className="text-sm text-slate-600">Sample reviews stay out of the pilot report. Exit the demo and import your research results to start measuring the pilot.</p> : <>
              <p className="mb-3 text-sm text-slate-600">{metrics.reviewed ? "These figures update as you review each lead." : "Review a lead to see your first results here."}</p>
              {metrics.sourcesUncleared > 0 && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Preliminary results. The official benchmark requires cleared evidence for every lead. <button type="button" onClick={() => goTo("sources")} className="font-medium underline">Check source clearance</button></p>}
              <dl className="divide-y divide-border text-sm">
                {[
                  ["Website classification accuracy", `${percentage(metrics.reviewed ? metrics.correct / metrics.reviewed : null)} (${metrics.correct}/${metrics.reviewed})`],
                  ["High-confidence qualification precision", `${percentage(metrics.precision)} (${metrics.confirmedHigh}/${metrics.highPredictions})`],
                  ["Unknown rate", `${percentage(metrics.reviewed ? metrics.unknown / metrics.reviewed : null)} (${metrics.unknown}/${metrics.reviewed})`],
                  ["Confirmed duplicates", metrics.duplicates],
                  ["Unsupported absence findings", metrics.unsupported],
                  ["Rows lacking cleared evidence", metrics.sourcesUncleared],
                  ["Review effort", `${metrics.minutes.toFixed(1)} min`],
                  ["Average review time", metrics.reviewed ? `${(metrics.minutes / metrics.reviewed).toFixed(1)} min` : "—"],
                ].map(([label, value]) => <div className="flex items-start justify-between gap-3 py-2.5" key={label}><dt>{label}</dt><dd className="shrink-0 font-medium tabular-nums">{value}</dd></div>)}
              </dl>
              <div className="my-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-950">
                <p className="font-semibold">{metrics.gateMet ? "Proposed targets met" : metrics.reviewed < pilotSize ? "Pilot incomplete" : "Proposed targets unmet"}</p>
                <p className="mt-1">Targets: 50 reviews, at least 80% precision, zero confirmed duplicates, zero unsupported absence findings, and cleared evidence for every row.</p>
                {metrics.gateMet && <p className="mt-1">Confirm source coverage and business usefulness before starting MVP 1.0.</p>}
              </div>
              <p className="mb-4 text-xs text-muted-foreground">Precision uses reviewed high-confidence opportunity predictions. Unknowns and duplicates count against precision.</p>
              <Button variant="outline" onClick={downloadReport} disabled={!metrics.reviewed || metrics.sourcesUncleared > 0}>Download benchmark</Button>
              </>}
            </Section>}
      </div>
    </main>
  );
}

export default function PhaseZero() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? <PilotWorkspace /> : <main className="p-8" aria-busy="true">Loading LeadOS pilot…</main>;
}

"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { API_BASE, fetchApi } from "@/lib/api";
import { FileText, Upload, Target } from "lucide-react";

export default function ResumePage() {
  const [versions, setVersions] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyError, setHistoryError] = useState("");

  async function loadVersions() {
    try {
      setVersions(await fetchApi("/resume-ats/versions"));
      setHistoryError("");
    } catch { setHistoryError("Sign in to view your saved resume analyses."); }
  }
  useEffect(() => { void loadVersions(); }, []);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !role.trim() || busy) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    form.append("target_role", role.trim());
    form.append("job_description", description);
    try {
      const token = localStorage.getItem("prepverse_token");
      const response = await fetch(API_BASE + "/resume-ats/upload", {
        method: "POST", body: form, headers: token ? { Authorization: "Bearer " + token } : {}
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Analysis failed.");
      setResult(data.parsed_data);
      void loadVersions();
    } catch (err) { setError(err instanceof Error ? err.message : "Analysis failed."); }
    finally { setBusy(false); }
  }

  return <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
    <Navbar/>
    <div className="flex-1 flex max-w-7xl mx-auto w-full"><Sidebar/>
      <main className="flex-1 min-w-0 p-6 space-y-7">
        <header className="border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-black text-white">Resume & ATS Analysis</h1>
          <p className="text-sm text-slate-400 mt-1">Upload a resume and enter your target role to review its extracted evidence.</p>
        </header>
        <form onSubmit={upload} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="rounded-xl border border-dashed border-slate-600 p-4 space-y-3">
              <span className="flex items-center gap-2 font-semibold"><Upload size={18}/> Resume file</span>
              <input type="file" accept=".pdf,.docx,.txt" required onChange={e => setFile(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-300"/>
              <span className="text-xs text-slate-400">Text-based PDF, DOCX or TXT · up to 10 MB</span>
            </label>
            <label className="rounded-xl border border-slate-700 p-4 space-y-3">
              <span className="flex items-center gap-2 font-semibold"><Target size={18}/> Targeted role</span>
              <input required value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Backend Engineer" className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"/>
              <span className="text-xs text-slate-400">Enter the position you are applying for.</span>
            </label>
          </div>
          <label className="block text-sm text-slate-300">Job description <span className="text-slate-500">(optional, improves role matching)</span>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Paste the job requirements here" className="mt-2 w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-sm"/>
          </label>
          {error && <p role="alert" className="text-amber-300 text-sm">{error}</p>}
          <button disabled={busy || !file || !role.trim()} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-sm disabled:opacity-50">{busy ? "Parsing resume…" : "Analyze resume"}</button>
        </form>
        {result && <Analysis data={result}/>}
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Saved analyses</h2>
          {historyError && <p className="text-sm text-slate-400">{historyError}</p>}
          {!historyError && !versions.length && <p className="text-sm text-slate-400">No saved resumes yet.</p>}
          {versions.map(v => <button key={v.id} onClick={() => setResult(v.parsed_data)} className="w-full text-left rounded-xl border border-slate-800 bg-slate-900 p-4 flex items-center gap-3">
            <FileText className="text-indigo-400" size={20}/><span className="flex-1"><strong>{v.version_name}</strong><span className="block text-xs text-slate-400">{v.file_name} · {v.created_at}</span></span><span className="text-indigo-300 text-sm">View</span>
          </button>)}
        </section>
      </main>
    </div>
  </div>;
}

function Analysis({ data }: { data: any }) {
  if (!data) return null;
  return <section className="rounded-2xl border border-indigo-800 bg-slate-900 p-5 space-y-5">
    <div className="flex flex-wrap justify-between gap-3">
      <div><h2 className="text-xl font-bold">Resume analysis</h2><p className="text-sm text-slate-400">{data.target_role || "Saved resume"}</p></div>
      <div className="text-right"><div className="text-3xl font-black text-indigo-300">{data.score == null ? "—" : data.score + "%"}</div><span className="text-xs text-slate-400">{data.score_basis || "Previous score"} match</span></div>
    </div>
    {data.score == null && <p className="text-amber-300 text-sm">No reference criteria found for this role. Add a job description with specific skills.</p>}
    <div><h3 className="font-semibold mb-2">Extracted skills</h3><div className="flex flex-wrap gap-2">{(data.skills || []).map((s: string) => <span key={s} className="rounded-lg bg-indigo-950 text-indigo-200 px-3 py-1 text-xs">{s}</span>)}</div></div>
    <div className="grid md:grid-cols-2 gap-4">
      <div className="rounded-xl bg-slate-950 p-4"><h3 className="font-semibold text-emerald-300">Matched keywords</h3><p className="text-sm mt-2">{data.matched_keywords?.join(", ") || "None detected"}</p></div>
      <div className="rounded-xl bg-slate-950 p-4"><h3 className="font-semibold text-amber-300">Missing keywords</h3><p className="text-sm mt-2">{data.missing_keywords?.join(", ") || "None identified"}</p></div>
    </div>
    {!!data.evidence?.length && <div><h3 className="font-semibold">Resume evidence</h3>{data.evidence.map((e: any) => <p key={e.skill} className="text-sm text-slate-300 mt-1"><strong>{e.skill}</strong> · {e.excerpt}</p>)}</div>}
    {Object.entries(data.section_details || {}).map(([section, lines]) => <div key={section}>
      <h3 className="font-semibold">{section}</h3>
      <ul className="list-disc pl-5 text-sm text-slate-300">{(lines as string[]).map((line, i) => <li key={i}>{line}</li>)}</ul>
    </div>)}
    <div><h3 className="font-semibold">Suggested improvements</h3><ul className="list-disc pl-5 text-sm text-slate-300 mt-2">{(data.recommendations || []).map((r: string) => <li key={r}>{r}</li>)}</ul></div>
    <p className="text-xs text-slate-400">This score measures detected keyword coverage. It cannot verify experience or predict an employer's ATS decision.</p>
  </section>;
}

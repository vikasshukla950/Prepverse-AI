"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Clock, Target } from "lucide-react";
import { fetchApi } from "@/lib/api";

type Task = { title: string; description: string; minutes: number; completed: boolean };
type Day = { day: number; phase: string; tasks: Task[] };
type Plan = {
  id: number; role: string; track: string; total_days: number; minutes_per_day: number;
  start_date: string; completed_count: number; days: Day[];
};
const tracks = [
  ["software", "Software engineering"], ["web", "Web development"],
  ["data", "Data & analytics"], ["general", "Other / general placement"]
];
function localDate() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
function dayToday(start: string, total: number) {
  const elapsed = Math.floor((Date.parse(localDate()) - Date.parse(start)) / 86400000);
  return Math.min(total, Math.max(1, elapsed + 1));
}
function friendlyDate(start: string, day: number) {
  const date = new Date(start + "T12:00:00");
  date.setDate(date.getDate() + day - 1);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function PlacementPlanner() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [role, setRole] = useState("");
  const [track, setTrack] = useState("software");
  const [duration, setDuration] = useState("30");
  const [customDays, setCustomDays] = useState(45);
  const [minutes, setMinutes] = useState(60);
  const [start, setStart] = useState("");
  const [day, setDay] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setStart(localDate());
    fetchApi("/placement-plans/").then((result: Plan | null) => {
      setPlan(result);
      if (result) setDay(dayToday(result.start_date, result.total_days));
    }).catch(() => setError("Could not load your plan. Please sign in and check the backend connection."))
      .finally(() => setLoading(false));
  }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const result: Plan = await fetchApi("/placement-plans/", { method: "POST", body: JSON.stringify({
        role, track, total_days: duration === "custom" ? customDays : Number(duration),
        minutes_per_day: minutes, start_date: start
      }) });
      setPlan(result); setDay(dayToday(result.start_date, result.total_days)); setEditing(false);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create plan."); }
    finally { setBusy(false); }
  }
  async function update(task: number, completed: boolean) {
    if (!plan) return;
    setBusy(true); setError("");
    try {
      const result: Plan = await fetchApi(`/placement-plans/${plan.id}/task`, {
        method: "PATCH", body: JSON.stringify({ day, task, completed })
      });
      setPlan(result);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save progress."); }
    finally { setBusy(false); }
  }
  const selected = plan?.days[day - 1];
  const percent = plan ? Math.round(plan.completed_count / (plan.total_days * 3) * 100) : 0;
  const field = "rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white w-full";
  return <section className="rounded-3xl border border-indigo-500/30 bg-slate-900/70 p-5 sm:p-6 space-y-5">
    <div className="flex flex-wrap justify-between items-start gap-3">
      <div>
        <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider"><Target size={16}/> Placement planner</div>
        <h2 className="text-xl font-bold text-white mt-2">Your placement timeline</h2>
        <p className="text-sm text-slate-400 mt-1">Choose your goal and daily study time to build a day-by-day plan.</p>
      </div>
      {plan && !editing && <button className="rounded-xl border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800" onClick={() => {
        setRole(plan.role); setTrack(plan.track); setDuration(["30","60","90"].includes(String(plan.total_days)) ? String(plan.total_days) : "custom");
        setCustomDays(plan.total_days); setMinutes(plan.minutes_per_day); setStart(plan.start_date); setEditing(true); setError("");
      }}>Create revised plan</button>}
    </div>
    {loading && <p className="text-sm text-slate-400">Loading your plan…</p>}
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
    {!loading && (!plan || editing) && <form onSubmit={create} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-sm text-slate-300 space-y-1 block">Target role
          <input className={field} required minLength={2} maxLength={100} placeholder="e.g. Web Developer" value={role} onChange={e => setRole(e.target.value)}/>
        </label>
        <label className="text-sm text-slate-300 space-y-1 block">Preparation track
          <select className={field} value={track} onChange={e => setTrack(e.target.value)}>{tracks.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
        </label>
        <label className="text-sm text-slate-300 space-y-1 block">Timeline
          <select className={field} value={duration} onChange={e => setDuration(e.target.value)}>
            <option value="30">1 month · 30 days</option><option value="60">2 months · 60 days</option>
            <option value="90">3 months · 90 days</option><option value="custom">Custom duration</option>
          </select>
        </label>
        {duration === "custom" && <label className="text-sm text-slate-300 space-y-1 block">Number of days
          <input className={field} type="number" min={7} max={180} required value={customDays} onChange={e => setCustomDays(Number(e.target.value))}/>
        </label>}
        <label className="text-sm text-slate-300 space-y-1 block">Minutes per day
          <input className={field} type="number" min={15} max={240} required value={minutes} onChange={e => setMinutes(Number(e.target.value))}/>
        </label>
        <label className="text-sm text-slate-300 space-y-1 block">Start date
          <input className={field} type="date" required value={start} onChange={e => setStart(e.target.value)}/>
        </label>
      </div>
      {plan && <p className="text-xs text-slate-400">Creating a revised plan starts fresh progress. Your previous plan remains stored.</p>}
      <div className="flex gap-3">
        <button disabled={busy} className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Creating…" : "Generate daily plan"}</button>
        {editing && <button type="button" onClick={() => setEditing(false)} className="px-4 text-sm text-slate-300">Cancel</button>}
      </div>
    </form>}
    {plan && !editing && selected && <div className="space-y-4">
      <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap justify-between gap-2">
          <div><h3 className="font-bold text-white">{plan.role}</h3><p className="text-xs text-slate-400 mt-1">{plan.total_days} days · {plan.minutes_per_day} min/day · Starts {plan.start_date}</p></div>
          <span className="text-sm font-bold text-indigo-300">{percent}% complete</span>
        </div>
        <div className="h-2 rounded-full bg-slate-800 overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${percent}%` }}/>
        </div>
        <p className="text-xs text-slate-400">{plan.completed_count} of {plan.total_days * 3} tasks completed</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <CalendarDays size={18} className="text-indigo-300"/>
        <label className="text-sm text-slate-300">View day <select className="ml-2 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" value={day} onChange={e => setDay(Number(e.target.value))}>
          {plan.days.map(d => <option key={d.day} value={d.day}>Day {d.day} · {friendlyDate(plan.start_date, d.day)}</option>)}
        </select></label>
        <span className="text-xs text-indigo-300">{selected.phase}</span>
        <button onClick={() => setDay(dayToday(plan.start_date, plan.total_days))} className="text-xs text-indigo-300 underline">Go to today</button>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {selected.tasks.map((task, i) => <div key={`${day}:${i}`} className={`rounded-2xl border p-4 space-y-2 ${task.completed ? "border-emerald-700 bg-emerald-950/20" : "border-slate-800 bg-slate-950/60"}`}>
          <div className="flex items-center gap-2 text-xs text-slate-400"><Clock size={14}/> {task.minutes} min</div>
          <h4 className="font-bold text-white">{task.title}</h4><p className="text-xs text-slate-400">{task.description}</p>
          <button disabled={busy} onClick={() => void update(i + 1, !task.completed)} className="flex items-center gap-2 text-sm font-semibold text-indigo-300 disabled:opacity-50">
            <CheckCircle2 size={16}/>{task.completed ? "Mark incomplete" : "Mark complete"}
          </button>
        </div>)}
      </div>
    </div>}
  </section>;
}

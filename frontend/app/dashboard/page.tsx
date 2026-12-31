"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2, Code2, FileCheck2, Flame, Map, Mic, Sparkles, Target, Video } from "lucide-react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import OrbitArt from "@/components/OrbitArt";
import { fetchApi } from "@/lib/api";

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    async function load() {
      try { const result = await fetchApi("/student/dashboard-data"); if (mounted) setData(result); }
      catch { if (mounted) setData(null); }
      finally { if (mounted) setLoading(false); }
    }
    load();
    const timer = setInterval(load, 15000);
    return () => { mounted = false; clearInterval(timer); };
  }, []);
  const metrics = data ? [
    { label: "Overall readiness", value: data.overall_readiness, icon: Activity, color: "violet", href: "/readiness" },
    { label: "Interview score", value: data.scores?.interview, icon: Mic, color: "mint", href: "/arena" },
    { label: "Coding readiness", value: data.scores?.coding, icon: Code2, color: "blue", href: "/coding" },
    { label: "ATS score", value: data.scores?.ats, icon: FileCheck2, color: "amber", href: "/ats" },
  ] : [];
  const pillars = data ? [
    ["Resume", data.scores?.resume], ["ATS optimization", data.scores?.ats],
    ["Technical skills", data.scores?.technical], ["Coding", data.scores?.coding],
    ["Communication", data.scores?.communication], ["Interview", data.scores?.interview],
  ] : [];
  return <div className="min-h-screen bg-slate-950 text-slate-100">
    <Navbar/>
    <div className="workspace-shell">
      <Sidebar/>
      <main className="dashboard-main">
        {loading ? <div className="dashboard-empty"><Sparkles size={22}/> Loading your workspace…</div> : !data ?
          <div className="dashboard-empty"><h1>Open your workspace</h1><p>Sign in to see your preparation results.</p><Link className="primary-action" href="/login">Sign in <ArrowRight size={16}/></Link></div> : <>
          <div className="dashboard-intro">
            <div className="eyebrow"><span className="eyebrow-line"/> STUDENT WORKSPACE</div>
            <span className="live-indicator"><span/> Live overview</span>
          </div>
          <section className="dashboard-hero">
            <div className="hero-copy">
              <div className="hero-kicker"><Sparkles size={15}/> Your preparation hub</div>
              <h1>Welcome back, {data.user_name?.split(" ")[0] || "student"}.</h1>
              <p>Your path to <strong>{data.target_role || "your next role"}</strong>{data.target_company ? <> at <strong>{data.target_company}</strong></> : null} starts here.</p>
              <div className="hero-actions">
                <Link className="primary-action" href="/arena"><Video size={16}/> Open interview arena <ArrowRight size={16}/></Link>
                <Link className="secondary-action" href="/roadmap"><Map size={16}/> View roadmap</Link>
              </div>
            </div>
            <div className="hero-art"><OrbitArt/></div>
          </section>
          <section aria-label="Your current scores" className="metric-grid">
            {metrics.map(({ label, value, icon: Icon, color, href }) => <Link href={href} className={`metric-card metric-${color}`} key={label}>
              <div className="metric-top"><span className="metric-icon"><Icon size={19}/></span><ArrowUpRight size={15} className="metric-arrow"/></div>
              <div className="metric-value">{value ?? "—"}<span>{value == null ? "" : "/ 100"}</span></div>
              <div className="metric-label">{label}</div>
              <div className="metric-track"><span style={{ width: `${Math.max(0, Math.min(100, value || 0))}%` }}/></div>
            </Link>)}
          </section>
          <div className="dashboard-columns">
            <div className="dashboard-primary-column">
              <section className="dashboard-panel">
                <div className="panel-heading"><div><div className="section-kicker">YOUR PLAN</div><h2>Today’s focus</h2></div><Link href="/roadmap" className="text-action">Roadmap <ArrowUpRight size={15}/></Link></div>
                {data.today_tasks?.length ? <div className="task-list">{data.today_tasks.map((task: any, index: number) => <div className="task-row" key={task.id}>
                  <span className={`task-number ${task.is_completed ? "done" : ""}`}>{task.is_completed ? <Check size={17}/> : String(index + 1).padStart(2, "0")}</span>
                  <div className="task-copy"><span className="task-category">{task.category}</span><h3>{task.title}</h3><p>{task.description}</p></div>
                  <Link href={task.action_url || "/roadmap"} className="task-link" aria-label={`Open ${task.title}`}><ArrowRight size={17}/></Link>
                </div>)}</div> : <div className="panel-empty"><Map size={21}/><p>No tasks scheduled yet. Open your roadmap to plan your next steps.</p></div>}
              </section>
              <section className="dashboard-panel">
                <div className="panel-heading"><div><div className="section-kicker">PRACTICE HISTORY</div><h2>Interview performance</h2></div><Link href="/arena" className="text-action">Arena <ArrowUpRight size={15}/></Link></div>
                {data.recent_interviews?.length ? <div className="interview-list">{data.recent_interviews.map((item: any) => <div className="interview-row" key={item.id}>
                  <span className="interview-icon"><Video size={17}/></span><div className="flex-1 min-w-0"><h3>{item.company} · {item.role}</h3><p>{item.answered}/{item.total} answers · {item.score == null ? "Awaiting score" : `${item.score}% concept coverage`}</p>
                  {item.improvement_points != null && <p>First to latest: {item.improvement_points > 0 ? "+" : ""}{item.improvement_points} points</p>}</div>
                  {item.status === "Completed" ? <Link href={`/arena/report/${item.id}`} className="text-action">Report <ArrowUpRight size={14}/></Link> : <span className="status-pill">{item.status}</span>}
                </div>)}</div> : <div className="panel-empty"><Video size={21}/><p>Complete a mock interview to see your results here.</p></div>}
              </section>
            </div>
            <div className="dashboard-secondary-column">
              <section className="dashboard-panel">
                <div className="panel-heading"><div><div className="section-kicker">SKILL PROFILE</div><h2>Readiness breakdown</h2></div><Target size={19} className="text-indigo-300"/></div>
                <div className="pillar-list">{pillars.map(([label, value], i) => <div className="pillar" key={String(label)}>
                  <div><span>{label}</span><strong>{value ?? "—"}{value == null ? "" : "%"}</strong></div>
                  <div className="pillar-track"><span style={{ width: `${Math.max(0, Math.min(100, Number(value) || 0))}%`, background: ["#9c8cff", "#72d9cb", "#77a9f4", "#a291fa", "#e1a6d9", "#72d9cb"][i] }}/></div>
                </div>)}</div>
                <Link href="/readiness" className="panel-footer-link">View full readiness report <ArrowRight size={15}/></Link>
              </section>
              <section className="dashboard-panel">
                <div className="panel-heading"><div><div className="section-kicker">GROWTH AREAS</div><h2>Focus next</h2></div><BookOpen size={19} className="text-indigo-300"/></div>
                <div className="focus-list">{data.weak_areas?.map((area: any, i: number) => <Link href={area.action_url || ["/vault", "/arena", "/coding"][i] || "/readiness"} className="focus-row" key={area.topic}>
                  <div><strong>{area.topic}</strong><small>{area.status}</small></div><span>{area.score}%</span><ArrowUpRight size={14}/>
                </Link>)}</div>
              </section>
            </div>
          </div>
          <div className="dashboard-bottom"><span><Flame size={16}/> {data.streak ?? 0} day streak</span><span><CheckCircle2 size={16}/> {data.xp ?? 0} XP earned</span><Link href="/sessions"><Check size={16}/> My mentor sessions <ArrowRight size={14}/></Link></div>
        </>}
      </main>
    </div>
  </div>;
}

"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ReadinessGauge from "@/components/ReadinessGauge";
import { 
  Sparkles, Flame, Target, Play, CheckCircle2, AlertTriangle, 
  ChevronRight, Calendar, Bot, Award, ArrowUpRight, BookOpen, Code, Video
} from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetchApi("/student/dashboard-data");
        setData(res);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
    const refresh = setInterval(loadDashboard, 15000);
    return () => clearInterval(refresh);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="flex items-center space-x-3 text-indigo-400 font-bold">
          <Sparkles className="h-6 w-6 animate-spin" />
          <span>Loading Career Command Center...</span>
        </div>
      </div>
    );
  }

  if (!data) return <main className="min-h-screen bg-slate-950 text-white p-8">
    <h1 className="text-xl font-bold">Dashboard unavailable</h1>
    <p className="mt-2">Sign in or check the backend connection to load your actual results.</p>
    <a href="/login" className="text-indigo-300 underline">Go to sign in</a>
  </main>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <Sidebar />

        <main className="flex-1 p-6 space-y-8 overflow-y-auto">
          
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-2xl font-black text-white">Good morning, {data.user_name} 👋</h1>
              <p className="text-xs text-slate-400 mt-1">
                Targeting <strong className="text-indigo-400">{data.target_role}</strong> at <strong className="text-white">{data.target_company}</strong>
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-400">
                <Flame className="h-4 w-4" />
                <span>{data.streak} Day Prep Streak!</span>
              </div>
              <div className="flex items-center space-x-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-300">
                <Award className="h-4 w-4" />
                <span>{data.xp} XP</span>
              </div>
            </div>
          </div>

          {/* Central 360° Readiness Gauge */}
          <ReadinessGauge score={data.overall_readiness} breakdown={data.scores} />
          <section className="rounded-2xl border border-indigo-800 bg-slate-900 p-5 space-y-3">
            <h2 className="text-lg font-bold text-white">Interview performance</h2>
            {!data.recent_interviews?.length && <p className="text-sm text-slate-400">Complete a mock interview to see your results here.</p>}
            {data.recent_interviews?.map((item: any) => <div key={item.id} className="rounded-xl bg-slate-950 p-4 space-y-2">
              <div className="flex flex-wrap justify-between gap-2"><strong>{item.company} · {item.role}</strong><span className="text-indigo-300 text-sm">{item.status}</span></div>
              <p className="text-sm text-slate-300">{item.answered}/{item.total} answers · {item.score == null ? "No scored answers yet" : item.score + "% concept coverage"}</p>
              {item.improvement_points != null && <p className="text-xs text-slate-400">First to latest answer {item.improvement_points > 0 ? "+" : ""}{item.improvement_points} percentage points</p>}
              {item.status === "Completed" && <a className="text-sm text-indigo-300 underline" href={"/arena/report/" + item.id}>View report</a>}
            </div>)}
          </section>

          {/* Grid Layout: Today's AI Tasks & Weak Areas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Today's AI Preparation Tasks (2 Columns) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                  <h2 className="text-lg font-extrabold text-white">Today's AI Recommended Tasks</h2>
                </div>
                <a href="/roadmap" className="text-xs font-bold text-indigo-400 hover:underline">View 14-Day Roadmap →</a>
              </div>

              <div className="space-y-3">
                {data.today_tasks.map((task: any) => (
                  <div key={task.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 flex items-center justify-between gap-4 glass-card-hover">
                    <div className="flex items-start space-x-3">
                      <div className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${task.is_completed ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"}`}>
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">{task.category}</span>
                        <h4 className={`text-sm font-bold ${task.is_completed ? "line-through text-slate-500" : "text-white"}`}>{task.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                      </div>
                    </div>

                    <a
                      href={task.action_url}
                      className={`rounded-xl px-4 py-2 text-xs font-bold shrink-0 transition-all ${
                        task.is_completed
                          ? "bg-slate-800 text-slate-400"
                          : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/30"
                      }`}
                    >
                      {task.is_completed ? "Completed" : "Start Task"}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Weak Area Heatmap & Improve This Action Buttons (1 Column) */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg font-extrabold text-white">Weak Area Heatmap</h2>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
                {data.weak_areas.map((w: any) => (
                  <div key={w.topic} className="rounded-xl bg-slate-950 p-3.5 border border-slate-800">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-white">{w.topic}</span>
                      <span className="text-amber-400">{w.score}% Score</span>
                    </div>

                    <div className="mt-2 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                        style={{ width: `${w.score}%` }}
                      ></div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">{w.status}</span>
                      <a
                        href={w.action_url}
                        className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/20 transition-all flex items-center"
                      >
                        <span>Improve this</span>
                        <ArrowUpRight className="ml-1 h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Upcoming Live Sessions */}
              <div className="rounded-2xl border border-indigo-900/40 bg-gradient-to-br from-indigo-950/30 to-slate-950 p-5">
                <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs">
                  <Calendar className="h-4 w-4" />
                  <span>Upcoming Mentor Mock Session</span>
                </div>
                <h4 className="text-sm font-bold text-white mt-2">1-on-1 SDE Mock with Sarah Chen (Google)</h4>
                <p className="text-xs text-slate-400 mt-1">Tomorrow at 10:00 AM • 45 Minutes</p>
                <a href="/sessions" className="mt-3 block text-center rounded-xl bg-slate-900 border border-slate-700 py-2 text-xs font-bold text-indigo-300 hover:bg-slate-800">
                  Enter Session Room
                </a>
              </div>

            </div>

          </div>

        </main>
      </div>
    </div>
  );
}

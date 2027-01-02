"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import OrbitArt from "@/components/OrbitArt";
import { Video, Sparkles, Play, Clock, Building2, BookOpen, Mic, Cpu, Volume2, Radio, CheckCircle2 } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function InterviewArenaSetupPage() {
  const [company, setCompany] = useState("TCS");
  const [role, setRole] = useState("Software Development Engineer (SDE)");
  const [topicFocus, setTopicFocus] = useState("Comprehensive Full-Stack (DSA + System Design + HR)");
  const [interviewType, setInterviewType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Medium");
  const [duration, setDuration] = useState(30);
  const [voiceModelEnabled, setVoiceModelEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const indiaCompanies = [
    { name: "TCS", desc: "Tata Consultancy Services · Core CS, Java, SQL and teamwork." },
    { name: "Infosys", desc: "Programming fundamentals, SQL and application testing." },
    { name: "Wipro", desc: "Data structures, debugging and application workflows." },
    { name: "HCLTech", desc: "Cloud operations, core CS and troubleshooting." },
    { name: "Tech Mahindra", desc: "Networking, APIs and service reliability." },
    { name: "LTIMindtree", desc: "LTI + Mindtree · Integration, APIs and data migration." },
    { name: "Mphasis", desc: "SQL, transactions and application development." },
    { name: "Persistent Systems", desc: "Product engineering, services and testing." },
    { name: "Coforge", desc: "Formerly NIIT Technologies · APIs and workflows." },
    { name: "L&T Technology Services", desc: "LTTS · Engineering, embedded systems and validation." },
  ];
  const globalCompanies = [
    { name: "Google", desc: "Focuses on algorithmic elegance, distributed consistency, and Googleyness." },
    { name: "Amazon", desc: "Heavy emphasis on Leadership Principles (STAR method) and AWS microservices." },
    { name: "Microsoft", desc: "Core CS, database isolation levels, cloud scalability, and concurrency." },
    { name: "Meta", desc: "Fast-paced live coding, newsfeed/caching design, and architectural trade-offs." },
    { name: "Adobe", desc: "Low-level design, C++ performance, OOP design patterns, and graphics pipelines." }
  ];

  const topicsList = [
    "Comprehensive Full-Stack (DSA + System Design + HR)",
    "Data Structures & Algorithms Deep-Dive",
    "System Design & Distributed Systems",
    "DBMS, SQL & Index Optimization",
    "Operating Systems, Concurrency & Threads",
    "Computer Networks (TCP/IP & Web Architecture)",
    "HR & Behavioral Leadership (STAR Method)"
  ];

  const handleStart = async () => {
    setLoading(true);
    setError("");
    const openingQuestion = `Hello and welcome! I am your AI Interviewer today for the ${role} role at ${company}. To get started, please tell me something about yourself, your technical background, and a key software project you are proud of.`;

    try {
      const res = await fetchApi("/interview/setup", {
        method: "POST",
        body: JSON.stringify({
          company,
          role,
          interview_type: `${interviewType} (${topicFocus})`,
          difficulty,
          topic_focus: topicFocus,
          duration_minutes: duration,
        }),
      });
      sessionStorage.setItem("prepverse_active_interview", JSON.stringify({
        ...res,
        company,
        role,
        topicFocus,
        voiceModelEnabled,
        duration_minutes: duration,
        first_question: res.first_question || openingQuestion,
        current_round: 1,
        total_rounds: 5,
        round_title: "Candidate Introduction & Background"
      }));
      window.location.href = "/arena/room";
    } catch (err) {
      setError("The interview could not be started. Check that the backend is running and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="workspace-shell">
        <Sidebar />

        <main className="workspace-content arena-content flex-1 p-6 space-y-8 overflow-y-auto">
          
          <section className="arena-banner">
            <div className="arena-banner-copy">
              <div className="hero-kicker"><Video size={15}/> INTERVIEW PRACTICE</div>
              <h1>AI Interview Arena</h1>
              <p>Build confidence with a spoken, company-focused mock interview. Choose your settings to begin.</p>
            </div>
            <div className="arena-banner-art"><OrbitArt/></div>
          </section>

          <div className="arena-layout grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Setup Form */}
            <div className="arena-setup lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 glass-card space-y-6">
              <div className="arena-section-title"><span className="section-kicker">SESSION SETTINGS</span><h2>Configure your interview</h2><p>Set the company, focus and pace for your practice session.</p></div>
              
              {/* Company Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center">
                  <Building2 className="h-4 w-4 mr-1 text-indigo-400" />
                  1. Indian IT Companies · Priority Tracks
                </label>
                <div className="company-grid grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {indiaCompanies.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={company === c.name}
                      onClick={() => setCompany(c.name)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        company === c.name
                          ? "bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-600/20"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      <div className="text-xs font-black">{c.name}</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{c.desc}</div>
                    </button>
                  ))}
                </div>
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-indigo-300">More companies</summary>
                  <div className="company-grid grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                    {globalCompanies.map(c => <button key={c.name} type="button" aria-pressed={company === c.name}
                      onClick={() => setCompany(c.name)}
                      className={`p-3 rounded-2xl border text-left transition-all ${company === c.name ? "bg-indigo-600/20 border-indigo-500 text-white" : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"}`}>
                      <div className="text-xs font-black">{c.name}</div><div className="text-[10px] text-slate-400 mt-0.5">{c.desc}</div>
                    </button>)}
                  </div>
                </details>
              </div>

              {/* Topic Focus Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center">
                  <BookOpen className="h-4 w-4 mr-1 text-emerald-400" />
                  2. Select Topic Focus
                </label>
                <select
                  value={topicFocus}
                  onChange={(e) => setTopicFocus(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                >
                  {topicsList.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Role, Difficulty & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                  >
                    <option>Software Development Engineer (SDE)</option>
                    <option>Frontend Engineer</option>
                    <option>Backend Engineer</option>
                    <option>Full-Stack Engineer</option>
                    <option>DevOps / Cloud Engineer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Round Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                  >
                    <option value="Easy">Easy (Foundations)</option>
                    <option value="Medium">Medium (Standard Industry)</option>
                    <option value="Hard">Hard (Bar Raiser)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Duration</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                  >
                    <option value={15}>15 Minutes (Sprint)</option>
                    <option value={30}>30 Minutes (Standard)</option>
                    <option value={60}>60 Minutes (Full Loop)</option>
                  </select>
                </div>
              </div>

              {/* Voice Model & Speech Settings Banner */}
              <div className="rounded-2xl bg-indigo-950/30 border border-indigo-800/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-8 w-8 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">AI Spoken Voice & Speech Recognition</div>
                      <div className="text-[10px] text-slate-400">Two-way natural conversation (AI speaks questions, user talks back)</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVoiceModelEnabled(!voiceModelEnabled)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                      voiceModelEnabled
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {voiceModelEnabled ? "Enabled" : "Muted"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1 border-t border-indigo-900/40">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Opening: &quot;Tell me about yourself&quot;</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Real-time WPM & filler word analysis</span>
                  </div>
                </div>
              </div>

              {/* Launch CTA */}
              {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
              <button
                onClick={handleStart}
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-xl shadow-indigo-600/30 hover:brightness-110 transition-all flex items-center justify-center space-x-2"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{loading ? "Preparing Voice Model..." : `Enter ${company} Live Voice Arena →`}</span>
              </button>

            </div>

            {/* Right Card: Feature Highlights */}
            <div className="arena-guide lg:col-span-5 space-y-4">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 glass-card space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center">
                  <Sparkles className="h-4 w-4 text-purple-400 mr-2" />
                  What the AI Evaluates in Real-Time:
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="rounded-xl bg-slate-950 p-3.5 border border-slate-800 space-y-1">
                    <div className="font-bold text-indigo-400 flex items-center">
                      <Radio className="h-3.5 w-3.5 mr-1.5" /> 5-Round Progressive Interview
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Begins with background and project introduction, moving adaptively into system architecture, concurrency, behavioral leadership (STAR), and retrospectives.
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950 p-3.5 border border-slate-800 space-y-1">
                    <div className="font-bold text-emerald-400 flex items-center">
                      <Mic className="h-3.5 w-3.5 mr-1.5" /> Speech Cadence & Filler Words
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Live WPM tracker (target: 120-150 WPM) and real-time detection of filler hesitations like &quot;um&quot;, &quot;like&quot;, &quot;basically&quot;.
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950 p-3.5 border border-slate-800 space-y-1">
                    <div className="font-bold text-purple-400 flex items-center">
                      <Volume2 className="h-3.5 w-3.5 mr-1.5" /> Natural Spoken AI Interviewer
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      The AI speaks each question aloud with visual soundwaves and listens for your natural spoken answer.
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 text-center">
                  All transcript data feeds directly into your verified 360° Readiness score report.
                </div>
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}

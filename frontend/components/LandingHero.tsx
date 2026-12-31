"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, AudioLines, BookOpen, Code2, Sparkles, Target } from "lucide-react";
import OrbitArt from "./OrbitArt";

export default function LandingHero() {
  return <section className="landing-hero">
    <div className="landing-hero-inner">
      <div className="landing-copy">
        <div className="hero-kicker"><Sparkles size={16}/> AI-powered career preparation</div>
        <h1>Practice with purpose.<br/><span>Interview with confidence.</span></h1>
        <p>Bring your resume, coding practice, and realistic AI interviews together in one focused workspace.</p>
        <div className="hero-actions">
          <Link className="primary-action" href="/login?tab=register">Start preparing <ArrowRight size={17}/></Link>
          <Link className="secondary-action" href="/arena">Explore interview arena <ArrowUpRight size={16}/></Link>
        </div>
      </div>
      <div className="landing-visual" aria-label="Illustration of the PrepVerse workspace">
        <div className="visual-top"><span><span className="visual-dot"/> PREPVERSE WORKSPACE</span><AudioLines size={17}/></div>
        <div className="visual-orbit"><OrbitArt/></div>
        <div className="visual-tools">
          {[{ icon: Target, label: "Readiness" }, { icon: Code2, label: "Coding" }, { icon: BookOpen, label: "Resources" }].map(({ icon: Icon, label }) =>
            <div key={label}><Icon size={17}/><span>{label}</span></div>)}
        </div>
      </div>
    </div>
  </section>;
}

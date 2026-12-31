"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { navigation, isRouteActive } from "@/lib/navigation";

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    const show = () => setOpen(true);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("prepverse:open-navigation", show);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("prepverse:open-navigation", show);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  const content = <>
    <div className="sidebar-heading"><span>Navigation</span><button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={19}/></button></div>
    <nav aria-label="Workspace navigation" className="sidebar-groups">
      {navigation.map(group => <div className="sidebar-group" key={group.label}>
        <div className="sidebar-label">{group.label}</div>
        {group.items.map(({ label, href, icon: Icon }) => {
          const active = isRouteActive(path, href);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={`sidebar-link ${active ? "is-active" : ""}`}>
            <Icon size={18} strokeWidth={1.8}/><span>{label}</span>{active && <span className="active-dot"/>}
          </Link>;
        })}
      </div>)}
    </nav>
    <Link href="/coach" className="sidebar-coach" onClick={() => setOpen(false)}>
      <span className="coach-icon"><Sparkles size={17}/></span>
      <span><strong>Need a hand?</strong><small>Ask your AI coach</small></span>
      <ArrowUpRight size={15}/>
    </Link>
  </>;
  return <>
    <aside className="workspace-sidebar">{content}</aside>
    {open && <div className="sidebar-overlay" onClick={() => setOpen(false)}>
      <aside className="sidebar-drawer" role="dialog" aria-modal="true" aria-label="Navigation" onClick={e => e.stopPropagation()}>{content}</aside>
    </div>}
  </>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import BrandMark from "./BrandMark";
import { allNavigation, isRouteActive } from "@/lib/navigation";
import { fetchApi } from "@/lib/api";

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const current = allNavigation.find(item => isRouteActive(path, item.href));
  const workspace = Boolean(current);
  const [user, setUser] = useState<any>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { setUser(JSON.parse(localStorage.getItem("prepverse_user") || "null")); } catch { setUser(null); }
  }, [path]);
  useEffect(() => {
    let active = true;
    if (!localStorage.getItem("prepverse_token")) return;
    fetchApi("/auth/me").then(profile => {
      if (!active) return;
      const saved = JSON.parse(localStorage.getItem("prepverse_user") || "null");
      if (saved && saved.full_name !== profile.full_name) {
        const updated = { ...saved, full_name: profile.full_name };
        localStorage.setItem("prepverse_user", JSON.stringify(updated));
        setUser(updated);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [path]);
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && workspace) {
        e.preventDefault(); setSearchOpen(true);
      }
      if (e.key === "Escape") { setSearchOpen(false); setAccountOpen(false); }
    };
    const outside = (e: MouseEvent) => { if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false); };
    window.addEventListener("keydown", keydown);
    window.addEventListener("mousedown", outside);
    return () => { window.removeEventListener("keydown", keydown); window.removeEventListener("mousedown", outside); };
  }, [workspace]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); else setQuery(""); }, [searchOpen]);
  const logout = () => {
    localStorage.removeItem("prepverse_token"); localStorage.removeItem("prepverse_user");
    window.location.href = "/login";
  };
  const initials = (user?.full_name || user?.name || "PV").split(" ").map((s: string) => s[0]).slice(0, 2).join("").toUpperCase();
  const home = user?.role === "mentor" ? "/mentor-dashboard" : ["admin", "placement_cell"].includes(user?.role) ? "/admin" : "/dashboard";
  const results = allNavigation.filter(item => item.label.toLowerCase().includes(query.toLowerCase().trim()));
  return <>
    <header className={`app-header ${workspace ? "workspace-header" : "public-header"}`}>
      <div className="header-inner">
        {workspace && <button className="mobile-nav-toggle icon-button" aria-label="Open navigation" onClick={() => window.dispatchEvent(new Event("prepverse:open-navigation"))}><Menu size={21}/></button>}
        <Link href="/" className="brand-lockup" aria-label="PrepVerse AI home">
          <BrandMark/><span className="brand-name">PrepVerse <b>AI</b></span>
        </Link>
        {workspace ? <>
          <div className="header-context"><span>Workspace</span><span className="crumb-separator">/</span><strong>{current?.label}</strong></div>
          <div className="header-actions">
            <button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search workspace"><Search size={17}/><span>Search workspace</span><kbd>Ctrl K</kbd></button>
            <div className="account-wrap" ref={accountRef}>
              <button className="account-trigger" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}>
                <span className="avatar">{initials}</span><span className="account-name">{user?.full_name || user?.name || "Account"}</span><ChevronDown size={15}/>
              </button>
              {accountOpen && <div className="account-menu">
                <div className="account-menu-label">{user?.email || "Account options"}</div>
                <Link href="/login" onClick={() => setAccountOpen(false)}><UserRound size={16}/> Switch account or role</Link>
                {user && <button onClick={logout}><LogOut size={16}/> Sign out</button>}
              </div>}
            </div>
          </div>
        </> : <>
          <nav className="public-nav" aria-label="Explore PrepVerse">
            <Link href="/vault">Resources</Link><Link href="/coding">Coding</Link><Link href="/arena">Interview Arena</Link><Link href="/mentors">Mentors</Link>
          </nav>
          <div className="header-actions public-actions">
            <Link href={user ? home : "/login"} className="public-signin">{user ? "Workspace" : "Sign in"}</Link>
            <Link href={user ? home : "/login?tab=register"} className="header-cta">{user ? "Dashboard" : "Get started"}<ArrowRight size={15}/></Link>
          </div>
        </>}
      </div>
    </header>
    {searchOpen && <div className="palette-backdrop" onMouseDown={() => setSearchOpen(false)}>
      <div className="command-palette" role="dialog" aria-modal="true" aria-label="Search workspace" onMouseDown={e => e.stopPropagation()}>
        <div className="palette-input"><Search size={20}/><input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a section…" aria-label="Find a section" onKeyDown={e => { if (e.key === "Enter" && results[0]) { router.push(results[0].href); setSearchOpen(false); } }}/><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={18}/></button></div>
        <div className="palette-results">{results.length ? results.map(({ href, label, icon: Icon }) => <Link href={href} key={href} onClick={() => setSearchOpen(false)}><Icon size={17}/>{label}<ArrowRight size={15}/></Link>) : <p>No matching sections.</p>}</div>
      </div>
    </div>}
  </>;
}

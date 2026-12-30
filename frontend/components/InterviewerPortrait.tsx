"use client";

export default function InterviewerPortrait({ speaking }: { speaking: boolean }) {
  return (
    <svg viewBox="0 0 480 360" role="img" aria-label="Illustrated AI interviewer" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="room" x2="1" y2="1"><stop stopColor="#273947"/><stop offset="1" stopColor="#101b29"/></linearGradient>
        <linearGradient id="skin" x2="1" y2="0.7"><stop stopColor="#b97755"/><stop offset="0.48" stopColor="#e5ad86"/><stop offset="1" stopColor="#ac694c"/></linearGradient>
        <linearGradient id="jacket" x2="1" y2="1"><stop stopColor="#41566c"/><stop offset="1" stopColor="#1c2a3e"/></linearGradient>
        <radialGradient id="light"><stop stopColor="#a0b9b6" stopOpacity=".32"/><stop offset="1" stopColor="#779897" stopOpacity="0"/></radialGradient>
      </defs>
      <path fill="url(#room)" d="M0 0h480v360H0z"/>
      <ellipse cx="200" cy="110" rx="230" ry="190" fill="url(#light)"/>
      <g opacity=".25" stroke="#82959d" fill="none"><path d="M28 0v360M39 0v360M52 0v360M420 0v360M433 0v360"/><path d="M0 263h480"/></g>
      <path d="M0 313h480v47H0z" fill="#192635" opacity=".55"/>
      <path d="M90 360q5-65 54-83l57-22h78l58 22q48 18 54 83z" fill="url(#jacket)"/>
      <path d="M207 226h66l5 42-38 47-39-47z" fill="url(#skin)"/>
      <path d="M198 260l42 42 42-42 15 100H183z" fill="#e2e5e2"/>
      <path d="M198 258l-31 15 15 37 16-6-10 18 32 38h20zM282 258l31 15-15 37-16-6 10 18-32 38h-20z" fill="#33465b" stroke="#506175" strokeWidth="2"/>
      <ellipse cx="166" cy="163" rx="12" ry="23" fill="#bb805e"/><ellipse cx="314" cy="163" rx="12" ry="23" fill="#bb805e"/>
      <path d="M166 119q1-72 74-73 72 0 75 73l-5 60q-7 42-38 64-15 12-32 12-19 0-35-13-31-24-37-66z" fill="url(#skin)"/>
      <path d="M166 147q-15-37-6-68 10-39 49-50 28-15 64 2 37 4 49 43 7 30-8 71l-5-35q-8-24-29-35-32 27-93 27-12 15-16 43z" fill="#292325"/>
      <path d="M170 91q36-50 100-49M177 79q39-38 81-40M190 89q55-18 79-42" fill="none" stroke="#51403b" strokeWidth="4" strokeLinecap="round" opacity=".7"/>
      <path d="M184 132q17-11 34-2M262 130q18-9 35 2" fill="none" stroke="#53382c" strokeWidth="5" strokeLinecap="round"/>
      <g fill="#eee0ce"><path d="M185 148q15-12 32 0-16 10-32 0z"/><path d="M263 148q16-12 32 0-15 10-32 0z"/></g>
      <g fill="#44382d"><ellipse cx="202" cy="148" rx="5" ry="7"/><ellipse cx="279" cy="148" rx="5" ry="7"/></g>
      <g fill="#fff" opacity=".8"><circle cx="203" cy="146" r="1.5"/><circle cx="280" cy="146" r="1.5"/></g>
      <path d="M240 145l-8 31q7 6 17 0" fill="none" stroke="#a86a50" strokeWidth="3" strokeLinecap="round"/>
      <g className={speaking ? "portrait-speaking" : ""} style={{ transformOrigin: "240px 202px" }}>
        <path d="M220 200q20-8 40 0-17 17-40 0z" fill="#894c40"/><path d="M222 200q18-3 36 0-17 6-36 0z" fill="#f0d5c4"/>
      </g>
      <path d="M207 219q32 30 65 0" fill="none" stroke="#80583f" strokeWidth="5" opacity=".19" strokeLinecap="round"/>
    </svg>
  );
}

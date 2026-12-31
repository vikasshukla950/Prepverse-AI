import { useId } from "react";

export default function OrbitArt({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg className={className} viewBox="0 0 520 270" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`${id}-ring`} x1="70" y1="245" x2="445" y2="25" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6552D7" stopOpacity=".1"/><stop offset=".32" stopColor="#8F7BFF"/><stop offset=".64" stopColor="#C0B4FF"/><stop offset="1" stopColor="#72E4D0" stopOpacity=".8"/>
      </linearGradient>
      <radialGradient id={`${id}-halo`}><stop stopColor="#7963EF" stopOpacity=".28"/><stop offset="1" stopColor="#7963EF" stopOpacity="0"/></radialGradient>
      <pattern id={`${id}-grid`} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#A79AFF" strokeOpacity=".13" strokeWidth="1"/></pattern>
    </defs>
    <rect width="520" height="270" fill={`url(#${id}-grid)`}/>
    <ellipse cx="286" cy="139" rx="205" ry="130" fill={`url(#${id}-halo)`}/>
    <g transform="translate(285 135) rotate(-22)">
      {Array.from({ length: 19 }, (_, i) => <ellipse key={i} cx="0" cy="0" rx={82 + i * 6.5} ry={25 + i * 2.9} stroke={`url(#${id}-ring)`} strokeWidth={i === 18 ? 1.8 : 1.15} opacity={.52 + i * .024}/>)}
      <ellipse cx="0" cy="0" rx="69" ry="18" stroke="#B7AAFF" strokeOpacity=".4" strokeDasharray="3 5"/>
    </g>
    <g fill="#8AF0DA"><circle cx="405" cy="55" r="3.5"/><circle cx="171" cy="202" r="3"/></g>
    <g stroke="#C0B4FF" strokeWidth="1.4" opacity=".8"><path d="M86 70v12m-6-6h12"/><path d="M461 178v10m-5-5h10"/></g>
    <circle cx="117" cy="116" r="2" fill="#A294FF"/><circle cx="439" cy="111" r="2" fill="#A294FF"/>
  </svg>;
}

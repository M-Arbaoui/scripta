// Clean SVG icon set — consistent 16x16 grid
export function SearchIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4 4"/></svg>
}
export function BookIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3a1 1 0 011-1h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3z"/><path d="M6 2v12M6 6h6M6 9h6"/></svg>
}
export function CompassIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="6.5"/><path d="M10.5 5.5l-2 4.5-2-1-1-2 4.5-2z"/></svg>
}
export function SunIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"/></svg>
}
export function MoonIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><path d="M13.5 9.5A6 6 0 016.5 2.5a6 6 0 100 11 6 6 0 007-4z"/></svg>
}
export function GridIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill={color}><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>
}
export function ListIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><line x1="1" y1="4" x2="15" y2="4"/><line x1="1" y1="8" x2="15" y2="8"/><line x1="1" y1="12" x2="15" y2="12"/></svg>
}
export function PlayIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill={color}><polygon points="3,1 14,8 3,15"/></svg>
}
export function DownloadIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v9M5 7l3 3 3-3"/><path d="M2 12v1a1 1 0 001 1h10a1 1 0 001-1v-1"/></svg>
}
export function ExternalIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 2H2v12h12V9M9 2h5v5M6 10l5-5"/></svg>
}
export function BackIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3L5 8l5 5"/></svg>
}
export function StarIcon({ size=16, color='currentColor', filled=false }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill={filled?color:'none'} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="8,1 10,6 15,6 11,9.5 12.5,14.5 8,11.5 3.5,14.5 5,9.5 1,6 6,6"/></svg>
}
export function XIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>
}
export function BellIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1a5 5 0 015 5c0 5 2 6 2 6H1s2-1 2-6a5 5 0 015-5z"/><path d="M6.5 13a1.5 1.5 0 003 0"/></svg>
}
export function FullscreenIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><path d="M1 5V1h4M11 1h4v4M1 11v4h4M15 11v4h-4"/></svg>
}
export function ExitFullscreenIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><path d="M5 1H1v4M11 1h4v4M5 15H1v-4M15 15h-4v-4"/></svg>
}
export function SpinnerIcon({ size=20, color='var(--accent)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <circle cx="10" cy="10" r="8" stroke={color} strokeWidth="2" strokeOpacity="0.2"/>
      <path d="M10 2a8 8 0 018 8" stroke={color} strokeWidth="2" strokeLinecap="round" style={{transformOrigin:'10px 10px', animation:'spin 0.75s linear infinite'}}/>
    </svg>
  )
}
export function PdfIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="1" width="10" height="14" rx="1"/><path d="M5 5h4M5 8h4M5 11h2"/><path d="M10 1v4h4"/></svg>
}
export function ChevronRight({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
}
export function MenuIcon({ size=16, color='currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><line x1="1" y1="4" x2="15" y2="4"/><line x1="1" y1="8" x2="15" y2="8"/><line x1="1" y1="12" x2="15" y2="12"/></svg>
}

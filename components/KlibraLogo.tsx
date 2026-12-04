/**
 * Marchio Klibra: il dorso del libro è l'asta della K, le pagine sono i bracci,
 * il nastrino segnalibro è il "segno" dello slogan.
 */
export function KlibraMark({ size = 32, color = 'currentColor', ribbon = '#c84060', className = '' }: { size?: number; color?: string; ribbon?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M10.5 12.5 L19 9 L19 58.5 L10.5 58.5 Z" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M19 9 L29 5.5" stroke={color} strokeWidth={2.1} />
      <path d="M22.5 12 L30.5 9.2" stroke={color} strokeWidth={1.6800000000000002} />
      <path d="M22.5 12 L22.5 57.5" stroke={color} strokeWidth={1.6800000000000002} />
      <path d="M24.5 40 L45.3 15" stroke={color} strokeWidth={2.1} />
      <path d="M24.5 34 L43.7 11" stroke={color} strokeWidth={2.1} />
      <path d="M24.5 28 L42.0 7" stroke={color} strokeWidth={2.1} />
      <path d="M24.5 22 L39.9 3.5" stroke={color} strokeWidth={2.1} />
      <path d="M24.5 40.0 Q30.8 44.5 36 58" stroke={color} strokeWidth={2.1} />
      <path d="M27.5 36.4 Q35.2 41.5 41.5 57" stroke={color} strokeWidth={2.1} />
      <path d="M30.5 32.8 Q39.6 38.3 47 55" stroke={color} strokeWidth={2.1} />
      <path d="M33.5 29.2 Q44.0 34.8 52.5 51.5" stroke={color} strokeWidth={2.1} />
      <path d="M25 49.5 L30.5 49.5 L30.5 62 L27.75 59.5 L25 62 Z" fill={ribbon} stroke={ribbon} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
}

/** Marchio + wordmark. Il colore segue `color` del testo (usa le classi Tailwind per il tema scuro). */
export default function KlibraLogo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <KlibraMark size={size} />
      <span className="font-[family-name:var(--font-headline)] font-medium tracking-tight" style={{ fontSize: size * 0.86, lineHeight: 1 }}>Klibra</span>
    </span>
  );
}

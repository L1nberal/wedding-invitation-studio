/**
 * Small inline-SVG ornaments shared by every card. No <defs>/ids, so any
 * number of cards can sit on one page and html-to-image exports them as-is.
 */

type BlossomVariant = "round" | "sakura" | "daisy";

const PETAL: Record<BlossomVariant, { count: number; d: string }> = {
  round: { count: 5, d: "M0 -1 C-4.5 -3 -4.5 -10 0 -11 C4.5 -10 4.5 -3 0 -1Z" },
  sakura: { count: 5, d: "M0 -1 C-4 -3 -5.5 -8 -2.2 -11 L0 -9.2 L2.2 -11 C5.5 -8 4 -3 0 -1Z" },
  daisy: { count: 8, d: "M0 -1.5 C-1.8 -4 -1.8 -9 0 -11 C1.8 -9 1.8 -4 0 -1.5Z" },
};

/** One flower centred at (x, y) inside a parent <svg>. */
export function BlossomShape({
  x = 0,
  y = 0,
  r = 12,
  color,
  center,
  variant = "round",
  rotate = 0,
  opacity = 1,
}: {
  x?: number;
  y?: number;
  r?: number;
  color: string;
  center: string;
  variant?: BlossomVariant;
  rotate?: number;
  opacity?: number;
}) {
  const { count, d } = PETAL[variant];
  const s = r / 11;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} opacity={opacity}>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={d} fill={color} transform={`rotate(${(360 / count) * i})`} />
      ))}
      <circle r="2.6" fill={center} />
      <circle r="1" fill={color} opacity="0.6" />
    </g>
  );
}

/** Pointed leaf whose base sits at (x, y), pointing along `rotate` degrees (0 = up). */
export function LeafShape({
  x = 0,
  y = 0,
  size = 14,
  color,
  rotate = 0,
  opacity = 1,
}: {
  x?: number;
  y?: number;
  size?: number;
  color: string;
  rotate?: number;
  opacity?: number;
}) {
  const s = size / 14;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} opacity={opacity}>
      <path d="M0 0 C4.5 -4 4.5 -10 0 -14 C-4.5 -10 -4.5 -4 0 0Z" fill={color} />
      <path d="M0 -1 L0 -12" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.7" />
    </g>
  );
}

/** Standalone blossom, e.g. under a photo or inside the arch window. */
export function Blossom({
  color,
  center,
  variant = "round",
  className,
}: {
  color: string;
  center: string;
  variant?: BlossomVariant;
  className?: string;
}) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true">
      <BlossomShape color={color} center={center} variant={variant} />
    </svg>
  );
}

/**
 * Corner bouquet drawn for the top-left corner; flip it with CSS
 * (`-scale-x-100`, `rotate-180`, …) for the other corners.
 */
export function CornerBouquet({
  primary,
  secondary,
  accent,
  leaf,
  variant = "round",
  className,
}: {
  primary: string;
  secondary: string;
  accent: string;
  leaf: string;
  variant?: BlossomVariant;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M4 4 C30 14 52 30 70 58" fill="none" stroke={leaf} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M4 4 C14 30 28 50 52 76" fill="none" stroke={leaf} strokeWidth="1.2" strokeLinecap="round" />
      <LeafShape x={40} y={26} size={16} color={leaf} rotate={70} opacity={0.85} />
      <LeafShape x={56} y={40} size={13} color={leaf} rotate={20} opacity={0.75} />
      <LeafShape x={22} y={42} size={15} color={leaf} rotate={160} opacity={0.85} />
      <LeafShape x={36} y={60} size={12} color={leaf} rotate={210} opacity={0.75} />
      <LeafShape x={64} y={58} size={11} color={leaf} rotate={40} opacity={0.7} />
      <BlossomShape x={20} y={18} r={17} color={accent} center={primary} variant={variant} rotate={10} />
      <BlossomShape x={46} y={14} r={10} color={secondary} center={primary} variant={variant} rotate={-14} />
      <BlossomShape x={14} y={46} r={11} color={secondary} center={primary} variant={variant} rotate={30} />
      <BlossomShape x={70} y={58} r={6} color={accent} center={primary} variant={variant} opacity={0.9} />
      <BlossomShape x={52} y={76} r={6} color={accent} center={primary} variant={variant} opacity={0.9} />
      <circle cx="60" cy="24" r="2.4" fill={primary} opacity="0.7" />
      <circle cx="30" cy="62" r="2" fill={primary} opacity="0.6" />
    </svg>
  );
}

/** Horizontal leafy sprig, used as the "leaves" decoration along the top. */
export function LeafSprig({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 24" className={className} aria-hidden="true">
      <path d="M6 12 H114" stroke={color} strokeWidth="1" strokeLinecap="round" />
      {[18, 34, 50, 70, 86, 102].map((x, i) => (
        <LeafShape key={x} x={x} y={12} size={9} color={color} rotate={i % 2 ? 60 : 120} opacity={0.85} />
      ))}
      {[26, 42, 78, 94].map((x, i) => (
        <LeafShape key={x} x={x} y={12} size={8} color={color} rotate={i % 2 ? -120 : -60} opacity={0.7} />
      ))}
      <circle cx="60" cy="12" r="3" fill={color} />
    </svg>
  );
}

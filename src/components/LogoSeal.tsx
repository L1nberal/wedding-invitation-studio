// Plain hex rather than theme tokens: this also renders inside next/og ImageResponse, which has no CSS variables.
const MOSS = "#2F4A3A";
const BRASS = "#C9A86A";

function waxEdge(lobes: number, radius: number, depth: number): string {
  const steps = lobes * 8;
  const points: string[] = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = radius - (depth * (1 - Math.cos(lobes * theta))) / 2;
    points.push(`${(20 + r * Math.cos(theta)).toFixed(2)} ${(20 + r * Math.sin(theta)).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}

const EDGE = waxEdge(16, 19.5, 1.4);

export function LogoSeal({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden>
      <path d={EDGE} fill={MOSS} />
      <circle cx="20" cy="20" r="14.6" fill="none" stroke={BRASS} strokeWidth="0.7" />
      <g fill={BRASS}>
        <path d="M11.2 13.6H14L16.18 24.95L19.4 16.2H21.9L24.05 24.78L27.4 13.6H28.4L24.5 26.6H23.5L20.08 17.93L16.5 26.6H15.5Z" />
        <rect x="10.1" y="12.9" width="5" height="0.9" />
        <rect x="26.2" y="12.9" width="3.4" height="0.9" />
      </g>
    </svg>
  );
}

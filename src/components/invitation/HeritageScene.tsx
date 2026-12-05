import type { CSSProperties, ReactNode } from "react";
import type { HeritageScene as SceneId, TemplateColors } from "@/lib/types";
import { BlossomShape, LeafShape } from "./ornaments";

/**
 * Illustrations for the "Bản sắc Việt" templates. Each scene draws on a
 * 300×400 canvas (the card's fixed 3:4 ratio) and keeps its motifs to the
 * edges — top strip y<30, bottom strip y>365, side gutters x<26 / x>274 —
 * or as a faint watermark, so the invitation text above it stays legible.
 */
export function HeritageScene({ scene, colors }: { scene: SceneId; colors: TemplateColors }) {
  const frame = FRAMES[scene];
  return (
    <>
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        {SCENES[scene](colors)}
      </svg>
      {frame?.(colors)}
    </>
  );
}

/**
 * A border line drawn in CSS rather than in the scene SVG: the card grows taller
 * than 3:4 with long content, and the "slice" SVG then crops its sides, so an SVG
 * frame never lines up with the card edge. Insets and widths are in cqw
 * (1cqw = 3 units of the 300-wide canvas); radii follow the card's own corners.
 */
function FrameLine({ inset, width, color }: { inset: number; width: number; color: string }) {
  const r = (edge: "--card-rt" | "--card-rb") => `max(0px, calc(var(${edge}) - ${inset}cqw))`;
  const style: CSSProperties = {
    inset: `${inset}cqw`,
    border: `${width}cqw solid ${color}`,
    borderRadius: `${r("--card-rt")} ${r("--card-rt")} ${r("--card-rb")} ${r("--card-rb")}`,
  };
  return <div className="pointer-events-none absolute z-10" style={style} aria-hidden />;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.round((cx + r * Math.cos(a)) * 100) / 100, Math.round((cy + r * Math.sin(a)) * 100) / 100];
}

/** Lạc bird in flight, facing right, centred on the origin. */
function LacBird({ x, y, rotate = 0, color, opacity = 1 }: { x: number; y: number; rotate?: number; color: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} fill={color} opacity={opacity}>
      <path d="M-11 1 C-6 -3 -1 -3 3 -1 L12 -2 L4 1.5 C0 4 -6 4 -11 1Z" />
      <path d="M-3 -1 L-8 -9 L1 -2Z" />
      <path d="M-6 1.5 L-13 5 L-8 0Z" />
    </g>
  );
}

function DongSon({ primary, accent, secondary }: TemplateColors) {
  const zigzag = (y: number, up: number) =>
    "M20 " + y + range(26).map((i) => ` L${30 + i * 10 - 5} ${y + up} L${30 + i * 10} ${y}`).join("");
  return (
    <>
      <g fill="none" stroke={accent} opacity="0.2">
        {[22, 34, 50, 64, 92, 116, 146].map((r) => (
          <circle key={r} cx="150" cy="200" r={r} strokeWidth={r > 100 ? 1.6 : 1.1} />
        ))}
        {range(36).map((i) => {
          const [x1, y1] = polar(150, 200, 50, i * 10);
          const [x2, y2] = polar(150, 200, 64, i * 10);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1" />;
        })}
        {range(24).map((i) => {
          const [cx, cy] = polar(150, 200, 78, i * 15);
          return <circle key={i} cx={cx} cy={cy} r="4.5" strokeWidth="1" />;
        })}
      </g>
      <polygon
        fill={accent}
        opacity="0.24"
        points={range(24)
          .map((i) => polar(150, 200, i % 2 ? 9 : 22, i * 15).join(","))
          .join(" ")}
      />
      {range(8).map((i) => {
        const [x, y] = polar(150, 200, 104, i * 45 + 20);
        return <LacBird key={i} x={x} y={y} rotate={i * 45 + 20} color={secondary} opacity={0.22} />;
      })}
      <g fill="none" stroke={accent} strokeWidth="1.2" strokeLinejoin="round">
        <path d="M16 9 H284 M16 27 H284" />
        <path d={zigzag(25, -12)} opacity="0.8" />
        <path d="M16 373 H284 M16 391 H284" />
        <path d={zigzag(375, 12)} opacity="0.8" />
      </g>
      <LacBird x={34} y={18} color={primary} opacity={0.8} />
      <LacBird x={266} y={18} rotate={180} color={primary} opacity={0.8} />
    </>
  );
}

function Lotus({ x, y, scale = 1, petal, inner, rotate = 0 }: { x: number; y: number; scale?: number; petal: string; inner: string; rotate?: number }) {
  const d = "M0 0 C-6 -7 -6 -18 0 -26 C6 -18 6 -7 0 0Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[-58, -30, 30, 58].map((a) => (
        <path key={a} d={d} fill={petal} opacity="0.85" transform={`rotate(${a})`} />
      ))}
      {[-14, 14].map((a) => (
        <path key={a} d={d} fill={inner} transform={`rotate(${a}) scale(0.9)`} />
      ))}
      <path d={d} fill={petal} transform="scale(0.85)" />
      <ellipse cx="0" cy="-3" rx="6" ry="2.4" fill="#E8C35A" />
    </g>
  );
}

function SenHong({ primary, secondary, accent }: TemplateColors) {
  return (
    <>
      <g fill="none" stroke={secondary} strokeWidth="0.8" opacity="0.35">
        <path d="M70 394 Q110 388 150 394 T230 394" />
        <path d="M90 386 Q120 381 150 386 T210 386" />
      </g>
      <path d="M38 372 C36 362 37 356 38 350" stroke={secondary} strokeWidth="2" fill="none" />
      <ellipse cx="22" cy="382" rx="40" ry="15" fill={secondary} opacity="0.9" />
      <path d="M22 382 L-12 378 M22 382 L52 374 M22 382 L44 394 M22 382 L0 394" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.8" />
      <Lotus x={38} y={354} scale={0.95} petal={accent} inner={primary} />
      <path d="M272 382 C272 370 270 362 268 354" stroke={secondary} strokeWidth="2" fill="none" />
      <ellipse cx="282" cy="388" rx="32" ry="12" fill={secondary} opacity="0.8" />
      <g transform="translate(268 356)">
        <path d="M0 0 C-7 -8 -6 -20 0 -28 C6 -20 7 -8 0 0Z" fill={accent} />
        <path d="M0 0 C-3 -8 -2 -18 0 -24 C4 -16 3 -8 0 0Z" fill={primary} opacity="0.55" />
      </g>
      <ellipse cx="236" cy="396" rx="18" ry="6" fill={secondary} opacity="0.55" />
      <g transform="translate(250 22) rotate(-18)" opacity="0.85">
        <line x1="-14" y1="0" x2="14" y2="0" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="15" cy="0" r="2" fill={primary} />
        {[-1, 1].map((s) => (
          <g key={s} fill={accent} opacity="0.55">
            <ellipse cx="6" cy={s * 6} rx="5" ry="2.4" transform={`rotate(${s * 20} 6 ${s * 6})`} />
            <ellipse cx="0" cy={s * 6} rx="5" ry="2.2" transform={`rotate(${s * -20} 0 ${s * 6})`} />
          </g>
        ))}
      </g>
      {[
        [30, 30, 20],
        [52, 18, -30],
        [282, 70, 50],
      ].map(([x, y, r]) => (
        <path key={`${x}-${y}`} d="M0 0 C-3 -4 -3 -9 0 -12 C3 -9 3 -4 0 0Z" fill={accent} opacity="0.55" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
    </>
  );
}

function meander(x0: number, y: number, count: number): string {
  return range(count)
    .map((i) => {
      const x = x0 + i * 12;
      return `M${x} ${y + 10} V${y} H${x + 10} V${y + 7} H${x + 4} V${y + 4} H${x + 7}`;
    })
    .join(" ");
}

function GomLam({ primary, secondary }: TemplateColors) {
  return (
    <>
      <g fill="none" stroke={secondary} strokeWidth="1.2">
        <path d={meander(60, 16, 15)} />
        <path d={meander(60, 374, 15)} />
      </g>
      <g fill="none" stroke={primary} opacity="0.12">
        <circle cx="150" cy="200" r="128" strokeWidth="2" />
        <circle cx="150" cy="200" r="118" strokeWidth="0.8" />
        <circle cx="150" cy="200" r="70" strokeWidth="0.8" />
      </g>
      {range(12).map((i) => {
        const [x, y] = polar(150, 200, 123, i * 30);
        return <BlossomShape key={i} x={x} y={y} r={6} color={primary} center="#ffffff" variant="daisy" opacity={0.14} />;
      })}
      {[
        [30, 30],
        [270, 30],
        [30, 370],
        [270, 370],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <LeafShape x={x} y={y} size={13} color={secondary} rotate={x < 150 ? (y < 200 ? 135 : 45) : y < 200 ? -135 : -45} opacity={0.8} />
          <BlossomShape x={x} y={y} r={11} color={primary} center="#ffffff" variant="daisy" />
        </g>
      ))}
    </>
  );
}

function Lantern({ x, y, color, cap }: { x: number; y: number; color: string; cap: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="3" stroke={cap} strokeWidth="0.8" />
      <rect x="-3.5" y="3" width="7" height="2.4" rx="0.6" fill={cap} />
      <ellipse cx="0" cy="13.5" rx="7.5" ry="8.6" fill={color} />
      <path d="M0 5 V22 M-4.5 6.5 Q-7 13.5 -4.5 20.5 M4.5 6.5 Q7 13.5 4.5 20.5" stroke={cap} strokeOpacity="0.45" strokeWidth="0.6" fill="none" />
      <rect x="-3.5" y="21.2" width="7" height="2.4" rx="0.6" fill={cap} />
      <path d="M0 23.6 V31 M-1.2 26 V30 M1.2 26 V30" stroke={color} strokeWidth="0.8" />
    </g>
  );
}

function HoiAn({ primary, secondary, accent }: TemplateColors) {
  const yAt = (x: number) => {
    const t = (x + 5) / 310;
    return 6 + 40 * t * (1 - t);
  };
  const lanterns: Array<[number, string]> = [
    [24, primary],
    [58, accent],
    [242, secondary],
    [276, primary],
  ];
  const roof =
    "M0 384 " +
    range(26)
      .map(() => "a6 6 0 0 1 12 0")
      .join(" ") +
    " V400 H0Z";
  return (
    <>
      <path d="M-5 6 Q150 26 305 6" fill="none" stroke={primary} strokeWidth="0.8" opacity="0.7" />
      {lanterns.map(([x, c]) => (
        <Lantern key={x} x={x} y={yAt(x)} color={c} cap="#5A2A14" />
      ))}
      {[
        [288, 46, 6],
        [280, 60, 5],
        [292, 72, 5],
        [284, 86, 4],
        [10, 52, 5],
        [16, 66, 4],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <LeafShape x={x} y={y} size={9} color="#5E7F45" rotate={i % 2 ? 140 : -140} opacity={0.8} />
          <BlossomShape x={x} y={y} r={r} color="#C2407A" center="#F6D9A8" opacity={0.9} rotate={i * 17} />
        </g>
      ))}
      <path d="M0 381 H300" stroke="#5A2A14" strokeWidth="1.4" />
      <path d={roof} fill="#6B3420" opacity="0.92" />
      <path d="M0 392 H300" stroke="#3E1E10" strokeWidth="0.6" opacity="0.6" />
    </>
  );
}

function MaiVang({ primary, secondary }: TemplateColors) {
  const bark = "#4A2414";
  const top: Array<[number, number, number]> = [
    [18, 26, 7],
    [50, 12, 8],
    [86, 16, 6],
    [114, 6, 7],
    [62, 40, 6],
    [34, 44, 5],
  ];
  const bottom: Array<[number, number, number]> = [
    [282, 374, 7],
    [250, 386, 8],
    [222, 380, 6],
    [266, 356, 5],
  ];
  return (
    <>
      <g fill="none" stroke={bark} strokeLinecap="round">
        <path d="M-4 32 C30 26 52 14 82 16 C100 17 114 8 132 2" strokeWidth="3" />
        <path d="M44 22 C48 32 56 38 66 42" strokeWidth="1.8" />
        <path d="M22 30 C28 38 30 42 34 46" strokeWidth="1.4" />
        <path d="M304 368 C278 374 258 386 214 382" strokeWidth="3" />
        <path d="M270 374 C268 366 266 360 266 354" strokeWidth="1.6" />
      </g>
      {[...top, ...bottom].map(([x, y, r], i) => (
        <BlossomShape key={i} x={x} y={y} r={r} color={primary} center="#C0392B" rotate={i * 23} />
      ))}
      {[
        [72, 26],
        [100, 12],
        [236, 386],
        [292, 382],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill={secondary} />
      ))}
      {[
        [16, 120, 30],
        [286, 150, -20],
        [12, 260, 60],
        [290, 300, 10],
      ].map(([x, y, r]) => (
        <path key={`${x}-${y}`} d="M0 0 C-4.5 -3 -4.5 -10 0 -11 C4.5 -10 4.5 -3 0 0Z" fill={primary} opacity="0.6" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
    </>
  );
}

function cloudScroll(x: number, y: number, flip = false): ReactNode {
  return (
    <path
      d="M0 0 c0 -6 8 -6 8 0 c0 4 -5 4 -5 1 M8 0 c2 -9 15 -9 15 0 c0 5 -7 5 -7 1 M23 0 c3 -5 10 -5 11 1"
      transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}
      fill="none"
      strokeLinecap="round"
    />
  );
}

function CungDinh({ primary, secondary }: TemplateColors) {
  const petals = range(16)
    .map((i) => {
      const x = 22 + i * 16;
      return `M${x} 392 Q${x} 380 ${x + 8} 376 Q${x + 16} 380 ${x + 16} 392`;
    })
    .join(" ");
  return (
    <>
      <g fill="none" stroke={primary} strokeWidth="1.3">
        <path d="M30 24 Q150 8 270 24" />
        <path d="M30 24 q-10 0 -14 -10 M270 24 q10 0 14 -10" />
        <path d="M44 28 Q150 15 256 28" opacity="0.6" />
        <path d={petals} opacity="0.9" />
        <path d="M18 396 H282" opacity="0.7" />
        <path d="M10 40 V360 M290 40 V360" opacity="0.5" />
        <path d="M14 46 V354 M286 46 V354" opacity="0.3" />
      </g>
      <g transform="translate(150 10)">
        <circle r="4.5" fill={primary} />
        <path d="M-9 0 q4 -7 9 -7 q5 0 9 7" fill="none" stroke={primary} strokeWidth="1" />
      </g>
      <g stroke={primary} strokeWidth="1.1" opacity="0.85">
        {cloudScroll(28, 54)}
        {cloudScroll(272, 54, true)}
        {cloudScroll(28, 352)}
        {cloudScroll(272, 352, true)}
      </g>
      <g stroke={secondary} strokeWidth="1" opacity="0.12" fill="none">
        <circle cx="150" cy="200" r="96" />
        <circle cx="150" cy="200" r="88" />
        {range(8).map((i) => {
          const [x, y] = polar(150, 200, 110, i * 45);
          return <g key={i}>{cloudScroll(x - 17, y)}</g>;
        })}
      </g>
    </>
  );
}

function Bamboo({ x, color }: { x: number; color: string }) {
  return (
    <g>
      {range(9).map((i) => (
        <rect key={i} x={x - 2.6} y={46 + i * 40} width="5.2" height="38" rx="2.4" fill={color} opacity="0.8" />
      ))}
      {[90, 170, 250, 330].map((y, i) => (
        <g key={y}>
          <LeafShape x={x} y={y} size={20} color={color} rotate={i % 2 ? 55 : -55} opacity={0.7} />
          <LeafShape x={x} y={y + 4} size={16} color={color} rotate={i % 2 ? 100 : -100} opacity={0.55} />
        </g>
      ))}
    </g>
  );
}

function Figure({ x, tunic, pants, hatColor, scale = 1 }: { x: number; tunic: string; pants: string; hatColor: string; scale?: number }) {
  return (
    <g transform={`translate(${x} 398) scale(${scale})`}>
      <path d="M-4 -22 L-4 0 M4 -22 L4 0" stroke={pants} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-6 -44 Q0 -47 6 -44 L9 -14 Q0 -11 -9 -14Z" fill={tunic} />
      <circle cx="0" cy="-49" r="4" fill="#E8C9A6" />
      <path d="M-11 -50 L11 -50 L0 -60Z" fill={hatColor} />
    </g>
  );
}

function NonLa({ primary, secondary, accent }: TemplateColors) {
  return (
    <>
      <Bamboo x={11} color={secondary} />
      <path d="M0 397 H300" stroke={secondary} strokeWidth="3" opacity="0.5" />
      {range(30).map((i) => (
        <path key={i} d={`M${i * 10 + 3} 397 l2 -6 M${i * 10 + 6} 397 l-1 -5`} stroke={secondary} strokeWidth="0.8" opacity="0.6" />
      ))}
      <Figure x={262} tunic={primary} pants="#F4F0E4" hatColor={accent} />
      <Figure x={282} tunic="#B23A3A" pants="#F4F0E4" hatColor={accent} scale={0.92} />
      <path d="M268 368 Q272 372 277 368" stroke="#E8C9A6" strokeWidth="1.6" fill="none" />
      <g fill="none" stroke={primary} strokeWidth="1" strokeLinecap="round" opacity="0.7">
        <path d="M236 22 q4 -4 8 0 q4 -4 8 0" />
        <path d="M258 14 q3 -3 6 0 q3 -3 6 0" />
      </g>
    </>
  );
}

function PhuongDo({ primary, secondary }: TemplateColors) {
  const leaf = "#5F7A3A";
  return (
    <>
      <g stroke="#7FA3CC" strokeWidth="0.6" opacity="0.28">
        {range(19).map((i) => (
          <line key={i} x1="0" x2="300" y1={52 + i * 18} y2={52 + i * 18} />
        ))}
      </g>
      <line x1="26" y1="0" x2="26" y2="400" stroke={secondary} strokeWidth="0.9" opacity="0.45" />
      {[80, 200, 320].map((y) => (
        <circle key={y} cx="11" cy={y} r="4" fill="#000000" opacity="0.07" />
      ))}
      <path d="M306 4 C276 10 250 26 220 20" stroke="#5A3A22" strokeWidth="2" fill="none" strokeLinecap="round" />
      {[230, 246, 262, 278, 294].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${18 - i * 2} l-6 22`} stroke={leaf} strokeWidth="0.6" />
          {range(6).map((j) => (
            <ellipse key={j} cx={x - 1 - j} cy={22 - i * 2 + j * 3.4} rx="2.6" ry="1" fill={leaf} opacity="0.8" transform={`rotate(${j % 2 ? 30 : -30} ${x - 1 - j} ${22 - i * 2 + j * 3.4})`} />
          ))}
        </g>
      ))}
      {[
        [284, 12, 8],
        [258, 22, 7],
        [236, 14, 6],
        [292, 34, 6],
        [270, 42, 5],
      ].map(([x, y, r], i) => (
        <BlossomShape key={i} x={x} y={y} r={r} color={primary} center="#F2C14E" rotate={i * 31} />
      ))}
      {[
        [282, 110, 20],
        [290, 180, -40],
        [276, 250, 70],
        [16, 300, 10],
        [40, 360, -30],
        [288, 330, 45],
      ].map(([x, y, r]) => (
        <path key={`${x}-${y}`} d="M0 0 C-4 -3 -4 -9 0 -10 C4 -9 4 -3 0 0Z" fill={primary} opacity="0.65" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <g transform="translate(38 384) rotate(-16)" fill="none" stroke={secondary} strokeWidth="0.9" strokeLinejoin="round" opacity="0.8">
        <path d="M-12 0 L14 -6 L-4 6Z M14 -6 L-2 2 L-4 6" />
      </g>
    </>
  );
}

function LuaChin({ primary, secondary, accent }: TemplateColors) {
  const band = (y: number) => `M0 ${y} C60 ${y - 10} 120 ${y + 8} 180 ${y - 2} C230 ${y - 10} 270 ${y + 4} 300 ${y - 4} V400 H0Z`;
  return (
    <>
      <circle cx="150" cy="0" r="18" fill={accent} opacity="0.85" />
      {range(9).map((i) => {
        const deg = 100 + i * 20;
        const [x1, y1] = polar(150, 0, 23, deg);
        const [x2, y2] = polar(150, 0, 30, deg);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth="1.4" strokeLinecap="round" />;
      })}
      <path d="M0 40 L36 12 L58 30 L82 8 L120 40Z" fill={secondary} opacity="0.14" />
      <path d="M180 40 L214 14 L240 32 L268 6 L300 30 V40Z" fill={secondary} opacity="0.14" />
      <path d={band(366)} fill={accent} opacity="0.35" />
      <path d={band(376)} fill={secondary} opacity="0.55" />
      <path d={band(386)} fill={accent} opacity="0.75" />
      <path d={band(395)} fill={secondary} opacity="0.85" />
      <g stroke={primary} fill="none" strokeLinecap="round">
        {[0, 8, 16].map((dx) => (
          <path key={dx} d={`M${18 + dx} 372 C${18 + dx} 340 ${26 + dx} 318 ${40 + dx} 308`} strokeWidth="1" opacity="0.7" />
        ))}
      </g>
      {[0, 8, 16].map((dx) =>
        range(6).map((j) => (
          <ellipse key={`${dx}-${j}`} cx={40 + dx - j * 2.2} cy={308 + j * 4} rx="1.4" ry="3" fill={accent} transform={`rotate(-30 ${40 + dx - j * 2.2} ${308 + j * 4})`} />
        )),
      )}
      <g fill="none" stroke={primary} strokeWidth="1" strokeLinecap="round" opacity="0.6">
        <path d="M222 30 q4 -4 8 0 q4 -4 8 0" />
        <path d="M244 22 q3 -3 6 0 q3 -3 6 0" />
      </g>
    </>
  );
}

function Mouse({ x, y, ink, flag }: { x: number; y: number; ink: string; flag?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 0 C-16 -2 -18 -8 -14 -11" stroke={ink} strokeWidth="1" fill="none" />
      <ellipse cx="0" cy="-3" rx="9" ry="5.5" fill={ink} />
      <circle cx="9" cy="-6" r="4" fill={ink} />
      <circle cx="8" cy="-10.5" r="2.2" fill={ink} />
      <circle cx="11" cy="-6.5" r="0.8" fill="#F1E3C6" />
      <path d="M-4 2 l-1 4 M4 2 l1 4" stroke={ink} strokeWidth="1.2" />
      {flag && (
        <>
          <line x1="4" y1="-6" x2="6" y2="-24" stroke={ink} strokeWidth="1" />
          <path d="M6 -24 L17 -21 L6 -17Z" fill={flag} />
        </>
      )}
    </g>
  );
}

function DongHo({ primary, secondary, accent }: TemplateColors) {
  const sparkles: Array<[number, number]> = [
    [40, 60], [90, 30], [210, 50], [262, 92], [30, 150], [270, 170], [60, 240], [250, 250], [36, 320], [270, 330], [120, 100], [190, 300], [150, 46], [100, 350],
  ];
  return (
    <>
      {sparkles.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="#ffffff" opacity="0.7" />
      ))}
      <Mouse x={85} y={386} ink={primary} flag={secondary} />
      <Mouse x={119} y={386} ink={primary} />
      <g transform="translate(139 372)">
        <line x1="0" y1="10" x2="28" y2="10" stroke={primary} strokeWidth="1.4" />
        <rect x="6" y="0" width="16" height="9" rx="2" fill={secondary} />
        <path d="M6 0 L14 -5 L22 0" fill={accent} />
      </g>
      <Mouse x={185} y={386} ink={primary} />
      <Mouse x={215} y={386} ink={primary} flag={accent} />
    </>
  );
}

function GomLamFrame({ primary }: TemplateColors) {
  return (
    <>
      <FrameLine inset={0} width={0.9} color={primary} />
      <FrameLine inset={2.15} width={0.27} color={primary} />
    </>
  );
}

/** Woodcut frame with a red seal stamped in each corner of the inner line. */
function DongHoFrame({ primary, secondary, accent }: TemplateColors) {
  // Far enough inside the rounded frame that the corner arc does not cut the seal.
  const corners: CSSProperties[] = [
    { left: "7cqw", top: "7cqw" },
    { right: "7cqw", top: "7cqw" },
    { left: "7cqw", bottom: "7cqw" },
    { right: "7cqw", bottom: "7cqw" },
  ];
  return (
    <>
      <FrameLine inset={0} width={1} color={primary} />
      <FrameLine inset={2.3} width={0.4} color={secondary} />
      {corners.map((pos, i) => (
        <svg key={i} viewBox="0 0 18 18" className="pointer-events-none absolute z-10 size-[5cqw]" style={pos} aria-hidden="true">
          <rect width="18" height="18" rx="2" fill={secondary} />
          <BlossomShape x={9} y={9} r={6} color={accent} center={primary} variant="round" />
        </svg>
      ))}
    </>
  );
}

const FRAMES: Partial<Record<SceneId, (c: TemplateColors) => ReactNode>> = {
  "gom-lam": GomLamFrame,
  "dong-ho": DongHoFrame,
};

const SCENES: Record<SceneId, (c: TemplateColors) => ReactNode> = {
  "dong-son": DongSon,
  "sen-hong": SenHong,
  "gom-lam": GomLam,
  "hoi-an": HoiAn,
  "mai-vang": MaiVang,
  "cung-dinh": CungDinh,
  "non-la": NonLa,
  "phuong-do": PhuongDo,
  "lua-chin": LuaChin,
  "dong-ho": DongHo,
};

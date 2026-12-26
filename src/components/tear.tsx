/** The torn-paper edge from the Kilishi Express pouch label. */

export const TEAR_WIDTH = 1600;
export const TEAR_HEIGHT = 48;

export function tornEdge(seed: number, lift: number, start = 0): string {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  const points: string[] = [];
  let x = 0;
  while (x < TEAR_WIDTH) {
    const swell =
      Math.sin((x / TEAR_WIDTH) * Math.PI * 5 + seed) * 9 +
      Math.sin((x / TEAR_WIDTH) * Math.PI * 13 + seed * 2) * 4;
    const y = 27 + swell + (random() - 0.5) * 7 + lift;
    points.push(`${x.toFixed(0)} ${y.toFixed(1)}`);
    x += 7 + random() * 20;
  }
  points.push(`${TEAR_WIDTH} ${(27 + lift).toFixed(1)}`);
  return `M0 ${start}L${points.join("L")}L${TEAR_WIDTH} ${start}Z`;
}

/**
 * Hangs a torn edge from the top of a section (or rises from its bottom).
 * `className` sets the paper colour through `text-*`. White paper needs no
 * `fibre`: its torn edge is already white.
 */
export function Tear({
  side = "top",
  seed = 7,
  fibre = true,
  className = "",
}: {
  side?: "top" | "bottom";
  seed?: number;
  fibre?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${TEAR_WIDTH} ${TEAR_HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className={`pointer-events-none absolute inset-x-0 z-10 h-8 w-full sm:h-12 ${
        side === "top" ? "-top-0.5" : "-bottom-0.5 -scale-y-100"
      } ${className}`}
    >
      {fibre ? <path d={tornEdge(seed, 5, 8)} fill="#fff" opacity="0.5" /> : null}
      <path d={tornEdge(seed, 0)} fill="currentColor" />
    </svg>
  );
}

/** Leading edge of a sheet that slides in sideways. */
export function SideTear({ side }: { side: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${TEAR_HEIGHT} ${TEAR_WIDTH}`}
      preserveAspectRatio="xMinYMid slice"
      className={`sheet-edge ${side === "left" ? "right-full -scale-x-100" : "left-full"}`}
    >
      <g transform={`matrix(0 1 1 0 0 0)`}>
        <path d={tornEdge(19, 6)} fill="#fff" />
        <path d={tornEdge(19, 0)} fill="currentColor" />
      </g>
    </svg>
  );
}

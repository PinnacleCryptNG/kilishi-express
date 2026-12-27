import "server-only";
import { tornEdge } from "@/components/tear";

/** Graph lines as one path, with a stronger line every fifth square. */
export function graphLines(width: number, height: number, square: number): { fine: string; strong: string } {
  let fine = "";
  let strong = "";
  for (let i = 0; i * square <= Math.max(width, height); i++) {
    const at = i * square + 0.5;
    const line = `${at <= width ? `M${at} 0V${height}` : ""}${at <= height ? `M0 ${at}H${width}` : ""}`;
    if (i % 5 === 0) strong += line;
    else fine += line;
  }
  return { fine, strong };
}

/** The printed label surface for share pictures: graph lines, and white paper torn along the foot. */
export function labelSvg(part: "lines" | "tear", width: number, height: number): string {
  const { fine, strong } = graphLines(width, height, 32);
  const scale = 1.35;
  const body =
    part === "lines"
      ? `<g fill="none" stroke="#fff"><path stroke-opacity=".16" d="${fine}"/><path stroke-opacity=".34" d="${strong}"/></g>`
      : `<g transform="translate(0 ${height}) scale(${scale} -${scale})"><path fill="#fff" d="${tornEdge(9, 0)}"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

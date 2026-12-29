/** Keeps words like 10-in-1 on one line; browsers otherwise split them at the hyphen. */
export function WholeWords({ children }: { children: string }) {
  return children.split(/(\S*-\S*)/).map((part, index) =>
    part.includes("-") ? <span key={index} className="whitespace-nowrap">{part}</span> : part,
  );
}

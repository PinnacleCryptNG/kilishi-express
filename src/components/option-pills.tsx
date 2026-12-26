"use client";

import type { OptionGroup } from "@/lib/catalog";

export function OptionPills({
  groups,
  selections,
  onChange,
  showLabels = false,
}: {
  groups: OptionGroup[];
  selections: Record<string, string>;
  onChange: (groupId: string, choiceId: string) => void;
  showLabels?: boolean;
}) {
  if (groups.length === 0) return null;

  return (
    <div className={showLabels ? "flex flex-wrap gap-x-6 gap-y-3" : "space-y-1.5"}>
      {groups.map((group) => (
        <fieldset key={group.id}>
          <legend className={showLabels ? "mb-1.5 text-sm font-semibold" : "sr-only"}>
            {group.label}
          </legend>
          <div className="flex gap-1.5">
            {group.choices.map((choice) => {
              const selected = selections[group.id] === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={selected}
                  className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl border-2 px-1.5 text-base font-extrabold sm:px-3 ${
                    showLabels ? "min-w-16" : "min-w-fit flex-1"
                  } ${
                    selected
                      ? "border-ink bg-ink text-white"
                      : "border-ink/20 bg-white text-ink hover:border-ink"
                  }`}
                  onClick={() => onChange(group.id, choice.id)}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

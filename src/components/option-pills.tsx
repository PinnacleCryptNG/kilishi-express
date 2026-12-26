"use client";

import type { OptionGroup } from "@/lib/catalog";

export function OptionPills({
  groups,
  selections,
  onChange,
}: {
  groups: OptionGroup[];
  selections: Record<string, string>;
  onChange: (groupId: string, choiceId: string) => void;
}) {
  if (groups.length === 0) return null;

  return (
    <div className="space-y-2">
      {groups.map((group) => (
        <fieldset key={group.id}>
          <legend className="sr-only">{group.label}</legend>
          <div className="flex flex-wrap gap-1.5">
            {group.choices.map((choice) => {
              const selected = selections[group.id] === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={selected}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-medium ${
                    selected
                      ? "bg-accent text-white"
                      : "bg-surface text-ink"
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

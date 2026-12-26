"use client";

import { formatNaira } from "@/lib/format";
import type { OptionGroup } from "@/lib/catalog";
import { FlameIcon } from "@/components/BrandIcons";

export function VariantSelector({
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
      {groups.map((group) => {
        const selected = selections[group.id];
        const isHeat = group.id === "heat";
        const useSelect = !isHeat && group.choices.length >= 4;

        return (
          <fieldset key={group.id}>
            <legend className="sr-only">{group.label}</legend>
            {useSelect ? (
              <select
                value={selected}
                onChange={(event) => onChange(group.id, event.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] px-2 py-2 text-xs font-medium text-ink sm:px-3 sm:text-sm"
                aria-label={group.label}
              >
                {group.choices.map((choice) => (
                  <option key={choice.id} value={choice.id}>
                    {choice.price
                      ? `${choice.label} · ${formatNaira(choice.price)}`
                      : choice.label}
                  </option>
                ))}
              </select>
            ) : (
              <div
                className={`grid gap-1 rounded-xl bg-surface p-1 ${
                  group.choices.length === 2 ? "grid-cols-2" : "grid-cols-3"
                }`}
              >
                {group.choices.map((choice) => {
                  const active = selected === choice.id;
                  const extraHot = choice.id === "extra-hot";
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      aria-pressed={active}
                      className={`inline-flex min-h-10 items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1 text-[11px] font-semibold sm:text-sm ${
                        active
                          ? "bg-white text-ink shadow-xs"
                          : "text-muted"
                      }`}
                      onClick={() => onChange(group.id, choice.id)}
                    >
                      {extraHot ? <FlameIcon className="h-3.5 w-3.5 text-accent" /> : null}
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

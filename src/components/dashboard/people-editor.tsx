"use client";

import { useActionState, useState, useTransition } from "react";
import { addPerson, newLink, savePerson, type PersonResult } from "@/app/dashboard/actions";
import { button, card, field } from "@/components/dashboard/ui";
import { AddPersonIcon, CopyIcon, KeyIcon, WhatsAppIcon } from "@/components/icons";
import { roleText, type Person, type Role } from "@/lib/dashboard";

const input = `${field} mt-1.5 font-medium`;
const choices: Role[] = ["staff", "manager"];

export function PeopleEditor({ people }: { people: Person[] }) {
  const [added, add, adding] = useActionState<PersonResult, FormData>(addPerson, {});
  return (
    <div className="dash-wrap grid items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <ul className="grid min-w-0 gap-3">
        {people.map((person) => <PersonRow key={`${person.userId}-${person.role}-${person.active}`} person={person} />)}
      </ul>
      <section className={`${card} min-w-0`}>
        <h2 className="flex items-center gap-3 text-3xl"><AddPersonIcon className="h-8 w-8 shrink-0 text-accent" />Add staff</h2>
        <form action={add} className="mt-5 grid gap-4">
          <label className="text-lg font-extrabold">Name<input name="name" required autoComplete="off" className={input} /></label>
          <label className="text-lg font-extrabold">Email<input name="email" type="email" required autoComplete="off" className={input} /></label>
          <fieldset>
            <legend className="text-lg font-extrabold">What can they do?</legend>
            {choices.map((role) => (
              <label key={role} className="mt-2 flex min-h-15 cursor-pointer items-center gap-3.5 rounded-xl bg-surface px-3.5 py-2.5 has-checked:bg-accent-soft">
                <input type="radio" name="role" value={role} defaultChecked={role === "staff"} className="h-5.5 w-5.5 shrink-0 accent-accent" />
                <span className="min-w-0 leading-tight"><span className="block text-lg font-extrabold">{roleText[role].label}</span>{roleText[role].can}</span>
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={adding} className={button.main}>
            {adding ? "Adding…" : "Give access"}
          </button>
        </form>
        <LinkCard result={added} />
      </section>
    </div>
  );
}

function PersonRow({ person }: { person: Person }) {
  const [busy, start] = useTransition();
  const [result, setResult] = useState<PersonResult>({});
  const run = (work: () => Promise<PersonResult>) =>
    start(async () => setResult(await work().catch(() => ({ error: "That didn’t save. Try again." }))));

  return (
    <li className={card}>
      <div className="flex items-start gap-4">
        <span
          data-tone={!person.active ? "roast" : person.role === "owner" ? "yellow" : person.role === "manager" ? "green" : "orange"}
          className="printed figure inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sheet text-3xl uppercase text-on-sheet sm:h-20 sm:w-20 sm:text-4xl"
          aria-hidden="true"
        >
          {person.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xl leading-tight font-extrabold break-words sm:text-2xl">{person.name}{person.me ? " (you)" : ""}</p>
          <p className="text-muted [overflow-wrap:anywhere]">{person.email}</p>
          <p className="mt-1.5 text-lg leading-snug">
            {person.active ? <><span className="font-extrabold">{roleText[person.role].label}.</span> {roleText[person.role].can}.</> : <span className="font-extrabold">No access.</span>}
          </p>
        </div>
      </div>
      {person.me || person.role === "owner" ? null : (
        <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
          {person.active ? (
            <>
              <button type="button" disabled={busy} className={button.quiet} onClick={() => run(() => savePerson({ ...person, role: person.role === "staff" ? "manager" : "staff" }))}>
                Make {person.role === "staff" ? "manager" : "staff"}
              </button>
              <button type="button" disabled={busy} className={button.quiet} onClick={() => run(() => newLink(person.userId))}><KeyIcon className="h-6 w-6 shrink-0" />New sign-in link</button>
              <button type="button" disabled={busy} className={`${button.quiet} text-danger!`} onClick={() => run(() => savePerson({ ...person, active: false }))}>Remove access</button>
            </>
          ) : (
            <button type="button" disabled={busy} className={button.quiet} onClick={() => run(() => savePerson({ ...person, active: true }))}>Give access back</button>
          )}
        </div>
      )}
      <LinkCard result={result} />
    </li>
  );
}

function LinkCard({ result }: { result: PersonResult }) {
  const [copied, setCopied] = useState(false);
  if (result.error) return <p role="alert" className="mt-3 font-extrabold text-danger">{result.error}</p>;
  if (!result.link) return null;
  const text = `Hello ${result.name}, open this link to choose your password for the Kilishi Express dashboard. It works once: ${result.link}`;
  return (
    <div role="status" className="mt-4 rounded-xl bg-accent-soft p-4">
      <p className="font-extrabold">Send {result.name} their sign-in link</p>
      <p>It works once and lasts an hour. Send it to them only.</p>
      <div className="mt-3 grid gap-2 min-[24rem]:grid-cols-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={button.dark}><WhatsAppIcon className="h-6 w-6 shrink-0" />WhatsApp</a>
        <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))} className={`${button.quiet} bg-bg`}><CopyIcon className="h-6 w-6 shrink-0" />{copied ? "Copied" : "Copy"}</button>
      </div>
    </div>
  );
}

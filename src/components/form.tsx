"use client";
import { useActionState, useState, useTransition, type ReactNode } from "react";
import type { State } from "@/actions/shared";
import { useT } from "./lang";

export function Message({ state }: { state: State }) {
  return (
    <div aria-live="polite">
      {state.error && <p className="mt-3 font-semibold text-bad" role="alert">{state.error}</p>}
      {state.ok && <p className="mt-3 font-semibold text-good">{state.ok}</p>}
    </div>
  );
}

/** A form bound to a server action, with waiting and error states. Text stays in the boxes after an error. */
export function ActionForm({ action, submit, children, className = "", quiet = false }: {
  action: (s: State, f: FormData) => Promise<State>; submit: string; children?: ReactNode; className?: string; quiet?: boolean;
}) {
  const [state, run, busy] = useActionState(action, {});
  const [, start] = useTransition();
  const t = useT();
  return (
    <form className={className} onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      start(() => run(data));
    }}>
      {children}
      <Message state={state} />
      <button className={`${quiet ? "btn-quiet" : "btn"} mt-4 w-full`} disabled={busy}>{busy ? t("Please wait…", "रुकिए…") : submit}</button>
    </form>
  );
}

/** One button that runs a server action. `ask` shows a question first. */
export function ActionButton({ action, children, className = "btn-quiet", ask, label }: {
  action: () => Promise<State>; children: ReactNode; className?: string; ask?: string; label?: string;
}) {
  const [busy, start] = useTransition();
  const [state, setState] = useState<State>({});
  return (
    <>
      <button type="button" className={className} disabled={busy} aria-label={label}
        onClick={() => { if (!ask || confirm(ask)) start(async () => setState((await action()) ?? {})); }}>{children}</button>
      {(state.error || state.ok) && <Message state={state} />}
    </>
  );
}

export function Password({ name, label, help, isNew }: { name: string; label: string; help?: string; isNew?: boolean }) {
  const [show, setShow] = useState(false);
  const t = useT();
  return (
    <div className="mt-4">
      <label className="font-semibold" htmlFor={name}>{label}</label>
      <div className="relative">
        <input id={name} name={name} type={show ? "text" : "password"} required maxLength={128} autoComplete={isNew ? "new-password" : "current-password"} aria-describedby={help && `${name}-help`} className="field pr-20" />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="absolute inset-y-0 right-0 min-w-16 px-3 font-semibold text-brand-ink">{show ? t("Hide", "छिपाएँ") : t("Show", "दिखाएँ")}</button>
      </div>
      {help && <p id={`${name}-help`} className="text-soft">{help}</p>}
    </div>
  );
}

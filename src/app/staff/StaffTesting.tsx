"use client";

import { useState, useSyncExternalStore } from "react";
import { ANALYTICS_OPTOUT_KEY } from "@/lib/analytics";

const subscribe = () => () => {};
function browserStatus() {
  try {
    return localStorage.getItem(ANALYTICS_OPTOUT_KEY) === "true" ? "on" : "off";
  } catch {
    return "unavailable";
  }
}

export default function StaffTesting() {
  const status = useSyncExternalStore(subscribe, browserStatus, () => "checking" as const);
  const [error, setError] = useState("");
  function setDisabled(disabled: boolean) {
    try {
      if (disabled) localStorage.setItem(ANALYTICS_OPTOUT_KEY, "true");
      else localStorage.removeItem(ANALYTICS_OPTOUT_KEY);
      // Clear any tag already loaded in this tab and reread the persisted choice.
      window.location.reload();
    } catch {
      setError("Could not save the setting. Use the local preview for testing.");
    }
  }

  const messages = {
    checking: "Checking this browser…",
    on: "Staff testing is ON. Analytics is disabled in this browser.",
    off: "Staff testing is OFF. Eligible public visits can be measured.",
    unavailable: "Browser storage is unavailable. Use the local preview for testing.",
  };
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-6 py-16 text-slate-100">
      <h1 className="text-3xl font-semibold">Staff testing</h1>
      <p className="mt-4 text-slate-300">Turn testing on before checking public contact links. Opening this page directly does not load Analytics.</p>
      <p role="status" className="my-6 rounded-xl border border-slate-700 p-4">{messages[status]}</p>
      <div className="flex flex-wrap gap-4">
        <button className="rounded-lg bg-brand-gold px-4 py-3 text-slate-950" onClick={() => setDisabled(true)}>Turn staff testing on</button>
        <button className="rounded-lg border border-slate-600 px-4 py-3" onClick={() => setDisabled(false)}>Turn staff testing off</button>
      </div>
      <p id="staff-storage-error" role="alert" className="mt-4 text-sm text-amber-200">{error}</p>
      <p className="mt-6 text-sm text-slate-300">Reload any other website tabs after changing this setting. Repeat on each device and browser used for testing. This does not remove past events or identify old tests.</p>
      {/* A full navigation applies the collection policy before any tag bootstrap. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="mt-6 inline-block text-brand-gold underline" href="/">Open website</a>
    </main>
  );
}

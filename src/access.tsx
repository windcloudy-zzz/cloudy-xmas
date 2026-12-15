"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Download, KeyRound } from "lucide-react";
import type { Tree } from "./christmas";
import { CardTitle } from "./cards";
import { useLanguage } from "./i18n";

export function AccessCard({ unlocked, restored }: { unlocked: boolean; restored: (tree: Tree) => void }) {
  const { t } = useLanguage();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(unlocked);
  const [error, setError] = useState<"accessFailed" | "accessInvalid" | "copyAccessManual" | null>(null);
  const [copied, setCopied] = useState(false);
  const [attempt, retry] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!unlocked) return;
    const controller = new AbortController();
    setBusy(true);
    setError(null);
    const timeout = setTimeout(() => {
      controller.abort();
      setError("accessFailed");
      setBusy(false);
    }, 15000);
    fetch("/api/access", { credentials: "same-origin", cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (typeof data.code !== "string") throw new Error();
        if (!controller.signal.aborted) setCode(data.code);
      })
      .catch(() => { if (!controller.signal.aborted) setError("accessFailed"); })
      .finally(() => { clearTimeout(timeout); if (!controller.signal.aborted) setBusy(false); });
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [unlocked, attempt]);

  async function restore(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!code.trim()) { setError("accessInvalid"); input.current?.focus(); return; }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/access", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json", "X-Christmas-Tree": "wish" },
        body: JSON.stringify({ code }),
        signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15000) : undefined,
      });
      if (response.status === 403) { setError("accessInvalid"); return; }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (typeof data.mine !== "number" || !Array.isArray(data.items)) throw new Error();
      restored(data as Tree);
    } catch { setError("accessFailed"); }
    finally { setBusy(false); }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      input.current?.select();
      try { if (document.execCommand("copy")) { setCopied(true); return; } } catch {}
      setError("copyAccessManual");
    }
  }

  function download() {
    const body = [t("title"), window.location.origin + "/", "", t("accessCode"), code, "", t("accessPrivate"), ""].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-cloudy-tree-access.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <form className="access-card" onSubmit={restore}>
      <KeyRound className="access-key" size={28} aria-hidden="true" />
      <CardTitle>{unlocked ? t("saveAccess") : t("restoreAccess")}</CardTitle>
      <p className="explain">{unlocked ? t("accessHint") : t("restoreHint")}</p>
      <label className="field">
        <span>{t("accessCode")}</span>
        <textarea ref={input} rows={3} value={code} maxLength={120} readOnly={unlocked}
          autoCapitalize="off" autoComplete="off" spellCheck={false} name="access-code"
          placeholder={unlocked ? t("accessLoading") : "CLOUDY-…"} disabled={busy}
          onFocus={event => { if (unlocked) event.target.select(); }}
          onChange={event => { setCode(event.target.value); setError(null); }} />
      </label>
      {error && <p className="warning" role="alert">{t(error)}</p>}
      {unlocked ? <>
        <button type="button" className="primary" disabled={busy || !code} onClick={copy} aria-live="polite">
          {copied ? <Check size={19} /> : <Copy size={19} />}{copied ? t("accessCopied") : t("copyAccess")}
        </button>
        {code && <button type="button" className="text-button" onClick={download}><Download size={16} />{t("downloadAccess")}</button>}
        {error === "accessFailed" && <button type="button" className="text-button" disabled={busy} onClick={() => retry(n => n + 1)}>{t("retry")}</button>}
        <p className="access-note">{t("accessPrivate")}</p>
      </> : <>
        <button className="primary" disabled={busy} type="submit">{busy ? t("accessLoading") : t("restore")}</button>
        <p className="access-note">{t("noAccessCode")}</p>
      </>}
    </form>
  );
}

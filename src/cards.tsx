"use client";

import { useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import { Check, Copy, PencilLine, Share2, X, Play, RotateCcw } from "lucide-react";
import { kinds, maxMessage, maxName, readDraft, type Draft, type Wish } from "./christmas";
import { useLanguage } from "./i18n";
import { Envelope, Ornament } from "./scene";

export function Dialog({
  children,
  close,
  busy = false,
}: {
  children: ReactNode;
  close: () => void;
  busy?: boolean;
}) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    const prior = document.activeElement as HTMLElement | null;
    element.showModal();
    return () => {
      element.close();
      prior?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="paper-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close();
      }}
    >
      <div className="paper">
        <button
          className="close"
          autoFocus
          type="button"
          aria-label={t("close")}
          onClick={close}
          disabled={busy}
        >
          <X size={22} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 id="paper-title">
      <i aria-hidden="true" /> {children} <i aria-hidden="true" />
    </h2>
  );
}

export function Composer({
  draft,
  change,
  editing,
  preview,
  busy,
  error,
  submit,
}: {
  draft: Draft;
  change: (d: Draft) => void;
  editing: boolean;
  preview: () => void;
  busy: boolean;
  error: string;
  submit: (d: Draft) => void;
}) {
  const { t, label } = useLanguage();
  const [warning, setWarning] = useState("");
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const value = readDraft(draft);
    if (!value) {
      setWarning(t("missing"));
      const form = event.currentTarget;
      if (!draft.name.trim()) form.querySelector("input")?.focus();
      else form.querySelector("textarea")?.focus();
      return;
    }
    submit(value);
  }
  return (
    <form onSubmit={send} className="composer" noValidate>
      <CardTitle>{editing ? t("edit") : t("compose")}</CardTitle>
      <p className="explain">{editing ? t("editHint") : t("hint")}</p>
      <label className="field">
        <span>{t("name")}</span>
        <input
          value={draft.name}
          name="name"
          placeholder={t("nickname")}
          maxLength={maxName}
          autoComplete="off"
          required
          disabled={busy}
          onChange={(e) => {
            setWarning("");
            change({ ...draft, name: e.target.value });
          }}
        />
      </label>
      <label className="field">
        <span>{t("message")}</span>
        <textarea
          rows={4}
          name="message"
          value={draft.message}
          required
          placeholder={t("placeholder")}
          maxLength={maxMessage}
          disabled={busy}
          onChange={(e) => {
            setWarning("");
            change({ ...draft, message: e.target.value });
          }}
        />
        <span className="charcount">
          {draft.message.length} / {maxMessage}
        </span>
      </label>
      <fieldset disabled={busy}>
        <legend>{t("choose")}</legend>
        <button type="button" className="preview-button" onClick={preview}>
          <Play size={14} fill="currentColor" />
          {t("preview")}
        </button>
        <div className="choices">
          {kinds.map((key) => (
            <label title={label(key)} className="choice" key={key}>
              <input
                type="radio"
                checked={key === draft.ornament}
                name="decoration"
                aria-label={label(key)}
                value={key}
                onChange={() => change({ ...draft, ornament: key })}
              />
              <span>
                <Ornament type={key} />
                <i>
                  <Check size={12} strokeWidth={3.4} />
                </i>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {(warning || error) && (
        <p className="warning" role="alert">
          {warning || error}
        </p>
      )}
      <button className="primary" type="submit" disabled={busy}>
        <Envelope />
        {busy ? t("saving") : editing ? t("update") : t("hang")}
      </button>
    </form>
  );
}

export function Collection({
  items,
  mine,
  read,
  edit,
}: {
  items: Wish[];
  mine: number;
  read: (index: number) => void;
  edit: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="collection">
      <CardTitle>{t("all")}</CardTitle>
      <p className="explain">{t("open")}</p>
      <div className="mail-list">
        {items
          .map((item, index) => (
            <button className="mail-row" key={item.id} onClick={() => read(index)}>
              <Ornament type={item.ornament} />
              <span className="excerpt">
                <strong>
                  <bdi>{item.name}</bdi>
                  {item.id === mine && <small>{t("mine")}</small>}
                </strong>
                <span>{item.message}</span>
              </span>
            </button>
          ))
          .reverse()}
      </div>
      <button className="text-button" onClick={edit}>
        <PencilLine size={17} />
        {t("edit")}
      </button>
    </div>
  );
}

export function Letter({
  items,
  mine,
  index,
  read,
  back,
  replay,
  edit,
}: {
  items: Wish[];
  mine: number;
  index: number;
  read: (index: number) => void;
  back: () => void;
  replay: () => void;
  edit: () => void;
}) {
  const { t } = useLanguage();
  const item = items[index];
  return (
    <div className="letter">
      <Ornament type={item.ornament} className="letter-decoration" />
      <h2 id="paper-title">{t("to")}</h2>
      <div className="writing" key={item.id}>
        <p dir="auto">{item.message}</p>
        <strong>
          — <bdi>{item.name}</bdi>
        </strong>
      </div>
      {item.id === mine && (
        <div className="own-controls">
          <button className="text-button" onClick={edit}>
            <PencilLine size={16} />
            {t("edit")}
          </button>
          <button className="text-button" onClick={replay}>
            <RotateCcw size={16} />
            {t("show")}
          </button>
        </div>
      )}
      <div className="paging">
        {items.length > 1 && (
          <button onClick={() => read((index + items.length - 1) % items.length)}>{t("prev")}</button>
        )}
        <button className="all" onClick={back}>
          {t("all")}
          {items.length > 1 ? " · " + (index + 1) + " / " + items.length : ""}
        </button>
        {items.length > 1 && (
          <button onClick={() => read((index + 1) % items.length)}>{t("next")}</button>
        )}
      </div>
    </div>
  );
}

export function ShareCard() {
  const { t } = useLanguage();
  const link = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const url = window.location.origin + "/";
  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      link.current?.select();
      try {
        if (document.execCommand("copy")) {
          setCopied(true);
          return;
        }
      } catch {}
      setError(t("manual"));
    }
  }
  async function nativeShare() {
    try {
      await navigator.share({ title: t("title"), text: t("shareText"), url });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setError(t("manual"));
    }
  }
  return (
    <div className="sharing">
      <Ornament type="bell" />
      <CardTitle>{t("share")}</CardTitle>
      <p className="explain">
        {t("anyone")}
        <br />
        {t("after")}
      </p>
      <input
        ref={link}
        aria-label={t("link")}
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
      />
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <button onClick={copy} className="primary" aria-live="polite">
        {copied ? (
          <>
            <Check size={20} />
            {t("copied")}
          </>
        ) : (
          <>
            <Copy size={20} />
            {t("copy")}
          </>
        )}
      </button>
      {typeof navigator.share === "function" && (
        <button className="text-button" onClick={nativeShare}>
          <Share2 size={16} />
          {t("send")}
        </button>
      )}
    </div>
  );
}

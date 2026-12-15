"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LockKeyhole, Share2, Music2, MailOpen, Sparkle, PencilLine, Check } from "lucide-react";
import { type Draft, type Tree } from "./christmas";
import { Composer, Collection, Dialog, Letter, ShareCard } from "./cards";
import { Envelope, Ornament, Scene, Sparkles } from "./scene";
import { LanguagePicker, useLanguage } from "./i18n";
import { Celebration, type Flight } from "./celebration";
import { playMusic } from "./music";
import { readerArt } from "./bunny";
import { AccessCard } from "./access";

const blank: Draft = { name: "", message: "", ornament: "bauble" };
type View = "write" | "edit" | "read" | "list" | "share" | "access" | null;

async function requestTree(method = "GET", draft?: Draft): Promise<Tree> {
  const reply = await fetch("/api/wishes", {
    cache: "no-store",
    credentials: "same-origin",
    method,
    ...(draft
      ? {
          headers: { "Content-Type": "application/json", "X-Christmas-Tree": "wish" },
          body: JSON.stringify(draft),
        }
      : {}),
    signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15000) : undefined,
  });
  const data = (await reply.json().catch(() => null)) as (Tree & { error?: string }) | null;
  if (!reply.ok || !data || !Array.isArray(data.items)) throw new Error(String(reply.status));
  return data;
}

export default function Home() {
  const [tree, setTree] = useState<Tree>({ mine: null, items: [] });
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);
  const { t } = useLanguage();
  const target = useRef<HTMLButtonElement>(null);
  const [flight, fly] = useState<Flight | null>(null);
  const [view, setView] = useState<View>(null);
  const [selected, setSelected] = useState(0);
  const [music, setMusic] = useState(false);
  const [draft, setDraft] = useState<Draft>(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [announcement, announce] = useState("");
  const audioStop = useRef<(() => void) | null>(null);
  const audioBusy = useRef(false);
  const loading = useRef(false);
  const sending = useRef(false);
  const generation = useRef(0);
  const unlocked = tree.mine !== null;

  const sync = useCallback(async () => {
    if (loading.current || sending.current) return;
    loading.current = true;
    const g = generation.current;
    try {
      const latest = await requestTree();
      if (g !== generation.current) return;
      if (latest.mine === null)
        setView((v) => (v === "list" || v === "read" || v === "edit" ? null : v));
      setTree(latest);
      setOffline(false);
      setLoaded(true);
    } catch {
      if (g === generation.current) setOffline(true);
    } finally {
      loading.current = false;
    }
  }, []);
  useEffect(() => {
    void sync();
    const refresh = () => {
      if (document.visibilityState === "visible") void sync();
    };
    const timer = setInterval(refresh, 22000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
      audioStop.current?.();
    };
  }, [sync]);

  // The shareable animation preview adds a temporary cloud only in memory.
  // It does not submit a wish or change the viewer's reading permissions.
  useEffect(() => {
    if (view === "write" || view === "edit" || window.location.hash === "#cloudy") readerArt();
  }, [view]);
  useEffect(() => {
    if (!loaded && !offline) return;
    function demo() {
      if (window.location.hash !== "#cloudy") return;
      fly(current => current ?? {
        item: { ...blank, id: -1, ornament: "cloud" },
        landed: false,
        preview: false,
      });
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
    }
    demo();
    window.addEventListener("hashchange", demo);
    return () => window.removeEventListener("hashchange", demo);
  }, [loaded, offline]);

  useEffect(() => {
    if (!announcement) return;
    const id = setTimeout(() => {
      announce("");
    }, 3600);
    return () => clearTimeout(id);
  }, [announcement]);

  function show(next: View) {
    setError("");
    setView(next);
    announce("");
  }
  function open() {
    if (offline) void sync();
    show(unlocked ? "list" : "write");
  }
  function read(index: number) {
    if (!unlocked) {
      show("write");
      return;
    }
    setSelected(index);
    show("read");
  }
  function edit() {
    if (tree.mine === null) return;
    const letter = tree.items.find((it) => it.id === tree.mine);
    if (letter) {
      setDraft({ name: letter.name, ornament: letter.ornament, message: letter.message });
      show("edit");
    }
  }
  async function send(value: Draft) {
    if (sending.current) return;
    if (!loaded && loading.current) {
      setError(t("wait"));
      return;
    }
    generation.current++;
    setSaving(true);
    sending.current = true;
    setError("");
    try {
      if (!loaded) await requestTree();
      const saved = await requestTree(view === "edit" ? "PATCH" : "POST", value);
      if (saved.mine === null) throw new Error("pending");
      const own = saved.items.find((it) => it.id === saved.mine);
      if (!own) throw new Error("pending");
      setLoaded(true);
      setOffline(false);
      setTree(saved);
      setView(null);
      setDraft(blank);
      if (view === "edit") announce(t("updated"));
      else fly({ item: own, preview: false, landed: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        t(
          msg === "401"
            ? "cookieError"
            : msg === "403"
              ? "invalid"
              : msg === "400"
                ? "missing"
                : "unavailable",
        ),
      );
    } finally {
      setSaving(false);
      sending.current = false;
    }
  }
  async function toggleMusic() {
    if (audioBusy.current) return;
    if (audioStop.current) {
      audioStop.current();
      audioStop.current = null;
      setMusic(false);
      return;
    }
    audioBusy.current = true;
    try {
      audioStop.current = await playMusic();
      setMusic(true);
    } catch {
      announce(t("audioError"));
    } finally {
      audioBusy.current = false;
    }
  }
  function preview() {
    fly({
      item: { ...draft, name: draft.name.trim(), id: tree.mine ?? -1 },
      preview: true,
      landed: false,
    });
  }
  const soundLabel = music ? t("mute") : t("play");
  return (
    <main className={"scene" + (flight ? " in-flight" : "")}>
      <Scene tree={tree} target={target} flight={flight} onRead={read} open={open} />
      <header className="header">
        <div className="greeting" lang="en">
          <Ornament type="bell" />
          <span>Merry Christmas</span>
        </div>
        <div className="actions">
          <LanguagePicker />
          <button
            className={"circle audio" + (music ? " playing" : "")}
            onClick={toggleMusic}
            aria-label={soundLabel}
            aria-pressed={music}
            title={soundLabel}
          >
            {music ? (
              <span aria-hidden="true" className="equalizer">
                <i />
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Music2 size={22} strokeWidth={1.85} />
            )}
          </button>
          <button
            className="circle share"
            onClick={() => show("share")}
            aria-label={t("share")}
            title={t("share")}
          >
            <Share2 size={21} strokeWidth={1.85} />
          </button>
        </div>
      </header>
      <div className="heading">
        <h1 aria-label={t("title")}>
          <Sparkles className="left" />
          <span className="weather">
            <span>⛅️</span>
            <img src="/sun-cloud.svg" alt="" width="100" height="88" />
          </span>
          <span>{t("tree")}</span>
          <Sparkles />
        </h1>
        <div className="counter" aria-live="polite">
          <i aria-hidden="true" />
          {offline ? (
            <button onClick={sync}>{t("offline")}</button>
          ) : (
            <span>
              {t("count")} <b>{loaded ? tree.items.length : "⋯"}</b>{" "}
              {tree.items.length === 1 ? t("one") : t("many")}
            </span>
          )}
          <i aria-hidden="true" />
        </div>
      </div>

      <div className="footer">
        <button className="primary main-action" onClick={open}>
          {unlocked ? <MailOpen size={26} strokeWidth={1.7} /> : <Envelope />}
          <span>{unlocked ? t("read") : t("write")}</span>
        </button>
        {unlocked ? (
          <div className="guide opened">
            <span>
              <Sparkle size={15} aria-hidden="true" />
              {t("tap")}
            </span>
            <button onClick={edit}>
              <PencilLine size={15} />
              {t("edit")}
            </button>
          </div>
        ) : (
          <p className="guide">
            <LockKeyhole size={15.5} aria-hidden="true" strokeWidth={2} />
            {t("first")}
          </p>
        )}
        <button className="access-link" type="button" onClick={() => show("access")}>
          {unlocked ? t("saveAccess") : t("already")}
        </button>
      </div>
      <div className={"notification" + (announcement ? " visible" : "")} role="status">
        {announcement && (
          <>
            <Check size={18} strokeWidth={2.6} />
            {announcement}
          </>
        )}
      </div>
      {view && !flight && (
        <Dialog close={() => show(null)} busy={saving} key={view}>
          {(view === "write" || view === "edit") && (
            <Composer
              draft={draft}
              preview={preview}
              change={(d) => {
                setDraft(d);
                setError("");
              }}
              editing={view === "edit"}
              busy={saving}
              error={error}
              submit={send}
            />
          )}
          {view === "share" && <ShareCard />}
          {view === "access" && <AccessCard unlocked={unlocked} restored={data => {
            generation.current++;
            setTree(data);
            setLoaded(true);
            setOffline(false);
            setView("list");
          }} />}
          {view === "list" && tree.mine !== null && (
            <Collection items={tree.items} mine={tree.mine} read={read} edit={edit} />
          )}
          {view === "read" && tree.mine !== null && tree.items[selected] && (
            <Letter
              items={tree.items}
              mine={tree.mine}
              index={selected}
              replay={() => fly({ item: tree.items[selected], preview: false, landed: false })}
              back={() => show("list")}
              read={read}
              edit={edit}
            />
          )}
        </Dialog>
      )}
      {flight && (
        <Celebration
          flight={flight}
          target={target}
          setLanded={(landed) => fly((prev) => (prev ? { ...prev, landed } : null))}
          close={() => fly(null)}
        />
      )}
    </main>
  );
}

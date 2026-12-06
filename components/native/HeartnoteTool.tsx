"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { detectLang, EXAMPLE, readNote, type Lang, type Reading } from "@/lib/reading";
import { drawCard, CARD_H, CARD_W } from "@/lib/card";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";

type Ui = ReturnType<typeof uiStringsFor>;
type Stage = "idle" | "work" | "done" | "error";

const JOURNAL_KEY = "same-rain.journal.v1";
const STAGE_MS = [260, 340, 320, 260];

function saveToJournal(reading: Reading, note: string): boolean {
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.unshift({
      id: `${Date.now()}`,
      at: new Date().toISOString(),
      note,
      lang: reading.lang,
      emotion: reading.emotion,
      rewrite: reading.rewrite,
      kinds: reading.matches.map((m) => ({ kind: m.kind, name: m.name })),
    });
    window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(list.slice(0, 200)));
    return true;
  } catch {
    return false;
  }
}

const FEEL = /[我私俺僕ぼく나내저alone|lonely|tired|scared|afraid|empty|nobody|missing|sad|angry|hurt|寂つら辛悲怖疲誰ひとり외롭지치무섭슬프아무도혼자孤独累难害怕孤单没想委屈撑哭烦空崩]/u;

/** A visitor who pastes a whole passage still gets a reading: read the sentence
 *  in it that carries the most feeling, and say which one was read. */
function pickSentence(raw: string): string {
  const text = raw.trim();
  if (text.length <= 600) return text;
  const parts = text
    .split(/(?<=[。！？!?…\.\n])/u)
    .map((part) => part.trim())
    .filter((part) => part.length >= 8 && part.length <= 300);
  let best = "";
  let score = -1;
  for (const part of parts) {
    const marks = part.match(FEEL);
    let n = marks ? marks.length : 0;
    if (/[。！？!?…]/u.test(part)) n += 1;
    if (n > score) { best = part; score = n; }
  }
  return best || parts[0] || text.slice(0, 300);
}

export default function HeartnoteTool({ h1, ui }: { h1: string; ui: Ui }) {
  const [value, setValue] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [step, setStep] = useState(0);
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState<"" | "ok" | "manual">("");
  const [longNote, setLongNote] = useState<string | null>(null);
  const cancelled = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const busy = stage === "work";
  const hasText = value.trim().length > 0;

  useEffect(() => {
    if (!busy) return;
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) / 1000), 120);
    return () => window.clearInterval(id);
  }, [busy]);

  const run = useCallback(async () => {
    const text = value.trim();
    if (!text) {
      setError(ui.errEmpty);
      setStage("idle");
      inputRef.current?.focus();
      return;
    }
    const heard = pickSentence(text);
    setLongNote(heard === text ? null : heard);
    cancelled.current = false;
    setError(null);
    setSaved("");
    setReading(null);
    setStage("work");
    setStep(0);
    setElapsed(0);
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    let next: Reading | null = null;
    try {
      for (let i = 0; i < 4; i += 1) {
        await wait(STAGE_MS[i]);
        if (cancelled.current) return;
        if (i === 1) next = readNote(heard);
        setStep(i + 1);
      }
    } catch {
      if (cancelled.current) return;
      setStage("error");
      setError(ui.contactErr);
      return;
    }
    if (cancelled.current || !next) return;
    const result = next;
    setReading(result);
    setStage("done");
    setSaved(saveToJournal(result, heard) ? "ok" : "manual");
    window.requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }, [ui, value]);

  const cancel = useCallback(() => {
    cancelled.current = true;
    setStage(reading ? "done" : "idle");
    setStep(0);
  }, [reading]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void run();
      }
    },
    [run],
  );

  // Paint the card once the reading exists and the fonts are really loaded.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !reading) return;
    const labels = {
      groups: { east: ui.groupEast, west: ui.groupWest, book: ui.groupBook, name: ui.matchesTitle },
      site: "Same Rain",
    };
    let alive = true;
    const paint = () => {
      if (alive) drawCard(canvas, reading, labels);
    };
    paint();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(paint).catch(() => undefined);
    }
    return () => {
      alive = false;
    };
  }, [reading, ui]);

  const saveCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "same-rain-card.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, "image/png");
  }, []);

  /* The example is offered in the language the visitor is writing in, so a
     reader who writes English, Japanese or Korean gets a sentence of that kind. */
  const exampleFor = useCallback((): string => {
    if (value.trim()) return EXAMPLE[detectLang(value)];
    const nav = (typeof navigator !== "undefined" ? navigator.language : "zh").toLowerCase();
    const pick: Lang = nav.startsWith("ja")
      ? "ja"
      : nav.startsWith("ko")
        ? "ko"
        : nav.startsWith("en")
          ? "en"
          : "zh";
    return EXAMPLE[pick];
  }, [value]);

  const stageWords = [ui.st1, ui.st2, ui.st3, ui.st4];
  const groupLabel: Record<string, string> = { east: ui.groupEast, west: ui.groupWest, book: ui.groupBook };

  return (
    <section className="hero" id="tool" aria-labelledby="tool-h1">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 className="h1" id="tool-h1">
            {h1}
          </h1>
          <p className="hero-hint">{ui.noteHint}</p>

          <div className="tool-card">
            <label className="tool-label" htmlFor="heartnote">
              {ui.noteLabel}
            </label>
            <textarea
              id="heartnote"
              name="heartnote"
              ref={inputRef}
              className="tool-input"
              value={value}
              placeholder={ui.notePlaceholder}
              rows={3}
              onKeyDown={onKeyDown}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
            />
            <div className="tool-row">
              <button
                type="button"
                className="link-btn example-btn"
                onClick={() => {
                setValue(exampleFor());
                setError(null);
                inputRef.current?.focus();
              }}
              >
                {ui.exampleLink}
              </button>
              <span className="tool-count" aria-hidden="true">
                {value.trim().length}
              </span>
            </div>

            <p className="small-note tool-lang-hint">{ui.langHint}</p>

            <button
              type="button"
              className="btn-primary tool-start"
              onClick={() => void run()}
              aria-disabled={!hasText || busy ? "true" : undefined}
              aria-busy={busy ? "true" : undefined}
            >
              {busy ? ui.workingTitle : hasText ? ui.start : ui.startMissing}
            </button>

            {error ? (
              <p className="field-error" role="alert">
                {error}
                {stage === "error" ? (
                  <button type="button" className="link-btn" onClick={() => void run()}>
                    {ui.retry}
                  </button>
                ) : null}
              </p>
            ) : null}

            {busy ? (
              <div className="wait">
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={4}
                  aria-valuenow={step}
                  aria-label={ui.workingTitle}
                >
                  <span className="progress-bar" style={{ width: `${(step / 4) * 100}%` }} />
                </div>
                <ol className="stage-list">
                  {stageWords.map((w, i) => (
                    <li key={w} className={i < step ? "stage stage--done" : i === step ? "stage stage--now" : "stage"}>
                      {w}
                    </li>
                  ))}
                </ol>
                <p className="wait-meta">
                  {ui.workingHint} · {formatMessage(ui.seconds, { s: elapsed.toFixed(1) })}
                </p>
                <button type="button" className="link-btn" onClick={cancel}>
                  {ui.cancel}
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="hero-side">
          <div className={reading ? "frame frame--card" : "frame"}>
            {reading ? (
              <canvas
                ref={canvasRef}
                className="card-canvas"
                width={CARD_W}
                height={CARD_H}
                role="img"
                aria-label={`${ui.emotionLabel}：${reading.emotion}`}
              />
            ) : (
              <>
                <img
                  className="frame-photo"
                  src="/images/rain-night-window.png"
                  alt="雨夜的窗，玻璃上带着水痕，窗外的城市灯光被雨模糊"
                  width={480}
                  height={600}
                />
                <p className="frame-caption">{ui.frameCaption}</p>
              </>
            )}
          </div>
          {reading ? (
            <div className="frame-actions">
              <button type="button" className="btn-primary" onClick={saveCard} data-shipsite-download="card">
                {ui.saveCard} · 720×1280
              </button>
              <p className="small-note">
                {ui.saveHint}
                {saved === "ok" ? ` · ${ui.journalStored}` : ""}
              </p>
            </div>
          ) : null}
        </div>

        <div className="hero-results" ref={resultRef} aria-live="polite">
          {reading ? (
            <div className="result" data-state="done">
              <p className="result-label">{ui.emotionLabel}</p>
              <p className="emotion-name">{reading.emotion}</p>
              <p className="result-label">{ui.rewriteLabel}</p>
              <p className="rewrite-text">{reading.rewrite}</p>
              <p className="result-count">{formatMessage(ui.matchCount, { n: reading.count })}</p>
              <ul className="matches">
                {reading.matches.map((m) => (
                  <li className="match" key={m.id}>
                    <p className="match-group">{groupLabel[m.kind] ?? m.kind}</p>
                    <h3 className="match-name">{m.name}</h3>
                    <blockquote className="match-quote">
                      <p>{m.quote}</p>
                    </blockquote>
                    <p className="match-meta">
                      {m.work} · {m.version}
                    </p>
                    <p className="match-why">
                      <strong>{ui.matchReason}</strong>
                      {m.reason}
                    </p>
                    <p className="match-bound">
                      <strong>{ui.notApply}</strong>
                      {m.boundary}
                    </p>
                    <p className="match-meta">
                      <a className="inline-link" href={m.source} target="_blank" rel="noopener noreferrer">
                        {ui.sourceLabel}
                      </a>
                    </p>
                  </li>
                ))}
              </ul>
              {longNote ? (
                <p className="small-note long-note">{ui.longPick.replace("{s}", longNote)}</p>
              ) : null}
              <p className="device-note">{ui.deviceNote}</p>
              <p className="crisis-line">{ui.crisisLine}</p>
              <div className="result-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    inputRef.current?.focus();
                    inputRef.current?.select();
                  }}
                >
                  {ui.again}
                </button>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setValue("");
                    setReading(null);
                    setStage("idle");
                    setSaved("");
                    inputRef.current?.focus();
                  }}
                >
                  {ui.newNote}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

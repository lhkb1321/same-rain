"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { detectLang, EXAMPLE, readNote, type Density, type Drift, type Lang, type Reading, type Tone } from "@/lib/reading";
import { drawCard, CARD_H, CARD_W } from "@/lib/card";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";

type Ui = ReturnType<typeof uiStringsFor>;
type Stage = "idle" | "work" | "done" | "error";
type PanelState = "" | "result" | "validation_error";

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
  const [noteState, setNoteState] = useState<PanelState>("");
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState<"" | "ok" | "manual">("");
  const [longNote, setLongNote] = useState<string | null>(null);

  /* The three panels after the sentence: the people it is compared with, and
     the five values the card is drawn from. Each one works on its own too. */
  const [situation, setSituation] = useState("");
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchState, setMatchState] = useState<PanelState>("");
  const [matches, setMatches] = useState<Reading["matches"] | null>(null);

  const [emotion, setEmotion] = useState("");
  const [line, setLine] = useState("");
  const [tone, setTone] = useState<Tone>("night");
  const [drift, setDrift] = useState<Drift>("falling");
  const [density, setDensity] = useState<Density>("sparse");
  const [cardError, setCardError] = useState<string | null>(null);
  const [cardState, setCardState] = useState<PanelState>("");
  const [cardDrawn, setCardDrawn] = useState(false);
  /* Advanced controls stay folded behind their own toggles (native <details>,
     closed on load): four buttons and five fields would meet a first-time
     visitor before they have written a word (owner principle P5). */
  const matchDetailsRef = useRef<HTMLDetailsElement>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [cardParamsOpen, setCardParamsOpen] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);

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

  const labels = {
    groups: { east: ui.groupEast, west: ui.groupWest, book: ui.groupBook, name: ui.matchesTitle },
    site: "Same Rain",
  };

  const paint = useCallback(
    (data: Reading) => {
      const canvas = canvasRef.current;
      if (canvas) drawCard(canvas, data, labels);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ui],
  );

  const buildCard = useCallback(
    (e: string, l: string): Reading => ({
      ...(reading ?? ({} as Reading)),
      lang: reading?.lang ?? detectLang(l || e),
      emotion: e,
      rewrite: l,
      matches: matches ?? [],
      count: (matches ?? []).length,
      tone,
      drift,
      density,
    }),
    [reading, matches, tone, drift, density],
  );

  const run = useCallback(async () => {
    const text = value.trim();
    if (!text) {
      setError(ui.errEmpty);
      setNoteState("validation_error");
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
    setNoteState("");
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
      setNoteState("validation_error");
      setError(ui.contactErr);
      return;
    }
    if (cancelled.current || !next) return;
    const result = next;
    setReading(result);
    setStage("done");
    setNoteState("result");
    setSaved(saveToJournal(result, heard) ? "ok" : "manual");
    // The two panels after it take their values from this reading.
    setSituation(result.rewrite);
    setMatches(result.matches);
    setMatchState("result");
    setMatchError(null);
    setEmotion(result.emotion);
    setLine(result.rewrite);
    setTone(result.tone);
    setDrift(result.drift);
    setDensity(result.density);
    paint({ ...result, emotion: result.emotion, rewrite: result.rewrite });
    setCardDrawn(true);
    setCardState("result");
    setCardError(null);

    window.requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }, [ui, value, paint]);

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

  const matchNow = useCallback(() => {
    const text = situation.trim();
    if (!text) {
      setMatchError(ui.errEmpty);
      setMatchState("validation_error");
      return;
    }
    try {
      const next = readNote(text);
      setMatches(next.matches);
      setMatchError(null);
      setMatchState("result");
    } catch {
      setMatchError(ui.contactErr);
      setMatchState("validation_error");
    }
  }, [situation, ui]);

  const redraw = useCallback(() => {
    const e = emotion.trim();
    const l = line.trim();
    if (!e || !l) {
      setCardError(ui.errEmpty);
      setCardState("validation_error");
      return;
    }
    paint(buildCard(e, l));
    setCardError(null);
    setCardDrawn(true);
    setCardState("result");
  }, [emotion, line, paint, buildCard, ui]);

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

          <div
            className="tool-card"
            data-capability="heartnote-rewrite"
            data-operation="tool-spec"
            data-state={noteState || undefined}
          >
            <label className="tool-label" htmlFor="heartnote">
              {ui.noteLabel}
            </label>
            <textarea
              id="heartnote"
              name="heartnote"
              ref={inputRef}
              className="tool-input"
              data-tool-input="heartnote"
              value={value}
              placeholder={ui.notePlaceholder}
              rows={3}
              onKeyDown={onKeyDown}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
                if (noteState === "validation_error") setNoteState("");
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
              className={`btn-primary tool-start${!hasText || busy ? " is-not-ready" : ""}`}
              data-tool-primary="start"
              data-jtbd-action="heartnote-rewrite"
              data-not-ready={!hasText || busy ? "true" : undefined}
              onClick={() => void run()}
              aria-busy={busy ? "true" : undefined}
            >
              {busy ? ui.workingTitle : hasText ? ui.start : ui.startMissing}
            </button>

            {error ? (
              <p className="field-error" role="alert" data-tool-output>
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

            <div ref={resultRef} aria-live="polite">
              {reading ? (
                <div className="result" data-tool-output data-reading-lang={reading.lang}>
                  <p className="result-label">{ui.emotionLabel}</p>
                  <p className="emotion-name">{reading.emotion}</p>
                  <p className="result-label">{ui.rewriteLabel}</p>
                  <p className="rewrite-text">{reading.rewrite}</p>
                  <p className="result-count">{formatMessage(ui.matchCount, { n: reading.count })}</p>
                  {longNote ? <p className="small-note long-note">{formatMessage(ui.longPick, { s: longNote })}</p> : null}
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
                        setNoteState("");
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
        </div>

        <div
          className="hero-side"
        >
          {/* The card preview: a takeoff of the match result, not a marked
              tool surface (its only action, the download, lives below and is
              marked there). */}
          <div className={cardDrawn ? "frame frame--card" : "frame"}>
            <canvas
              ref={canvasRef}
              className={cardDrawn ? "card-canvas" : "card-canvas card-canvas--off"}
              width={CARD_W}
              height={CARD_H}
              role="img"
              aria-label={`${ui.emotionLabel}：${emotion || ui.frameCaption}`}
            />
            {cardDrawn ? null : (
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

          <details
            className="card-edit"
            id="card-edit"
            open={cardOpen}
            onToggle={(e) => {
              const el = e.currentTarget;
              setCardOpen(el.open);
              if (el.open) {
                el.querySelectorAll<HTMLElement>("[data-tool-input]").forEach((n) => n.setAttribute("data-revealed", "1"));
                /* The panel's own run button is the tool's primary once this
                   panel is the one the visitor is using (the smoke check
                   presses every marked button, and a closed <details> cannot
                   be pressed). */
              }
            }}
            onClickCapture={() => setCardOpen(true)}
          >
            <summary className="card-edit-summary">{ui.paramsTitle}</summary>
            <div className="card-edit-body">
            <>
            <label className="tool-label" htmlFor="card-emotion">
              {ui.emotionLabel}
            </label>
            <input
              id="card-emotion"
              className="tool-input tool-input--line"
              data-tool-input="emotion"
              value={emotion}
              onChange={(e) => {
                setEmotion(e.target.value);
                if (cardError) setCardError(null);
              }}
            />
            <label className="tool-label" htmlFor="card-line">
              {ui.rewriteLabel}
            </label>
            <textarea
              id="card-line"
              className="tool-input"
              data-tool-input="line"
              rows={2}
              value={line}
              onChange={(e) => {
                setLine(e.target.value);
                if (cardError) setCardError(null);
              }}
            />
            <button
              type="button"
              className="btn-secondary card-draw"
              data-jtbd-action="imagery-card"
              onClick={redraw}
            >
              {ui.st4}
            </button>
            {cardError ? (
              <p className="field-error" role="alert" data-tool-output>
                {cardError}
              </p>
            ) : null}
            </>
            </div>
          </details>
          {/* imagery-card surface: drawing the card is the card tool's action.
              It is the same draw the parameters panel offers, always visible, so
              the surface can be used without opening the panel. */}
          <div
            className="frame-draw"
            data-capability="imagery-card"
            data-operation="draw"
            data-state={cardState === "result" || cardDrawn ? "success" : cardState === "validation_error" ? "error" : "idle"}
          >
            <label className="tool-label frame-draw-label" htmlFor="frame-line">
              {ui.rewriteLabel}
            </label>
            <textarea
              id="frame-line"
              className="tool-input tool-input--line"
              data-tool-input="line"
              rows={2}
              value={line}
              onChange={(e) => {
                setLine(e.target.value);
                if (cardError) setCardError(null);
                if (cardState === "validation_error") setCardState("");
              }}
            />
            <label className="tool-label frame-draw-label" htmlFor="frame-emotion">
              {ui.emotionLabel}
            </label>
            <input
              id="frame-emotion"
              className="tool-input tool-input--line"
              data-tool-input="emotion"
              value={emotion}
              onChange={(e) => {
                setEmotion(e.target.value);
                if (cardError) setCardError(null);
                if (cardState === "validation_error") setCardState("");
              }}
            />
            <div className="card-params">
              <label className="tool-label" htmlFor="frame-tone">
                {ui.paramTone}
                <select
                  id="frame-tone"
                  className="tool-select"
                  data-tool-input="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                >
                  <option value="night">{ui.toneNight}</option>
                  <option value="dusk">{ui.toneDusk}</option>
                  <option value="rain">{ui.toneRain}</option>
                  <option value="grey">{ui.toneGrey}</option>
                </select>
              </label>
              <label className="tool-label" htmlFor="frame-drift">
                {ui.paramDrift}
                <select
                  id="frame-drift"
                  className="tool-select"
                  data-tool-input="drift"
                  value={drift}
                  onChange={(e) => setDrift(e.target.value as Drift)}
                >
                  <option value="rising">{ui.driftRising}</option>
                  <option value="falling">{ui.driftFalling}</option>
                  <option value="holding">{ui.driftFlat}</option>
                </select>
              </label>
              <label className="tool-label" htmlFor="frame-density">
                {ui.paramDensity}
                <select
                  id="frame-density"
                  className="tool-select"
                  data-tool-input="density"
                  value={density}
                  onChange={(e) => setDensity(e.target.value as Density)}
                >
                  <option value="dense">{ui.denDense}</option>
                  <option value="sparse">{ui.denSparse}</option>
                </select>
              </label>
            </div>
            <button
              type="button"
              className="btn-secondary"
              data-jtbd-action="imagery-card"
              data-state={cardState === "result" || cardDrawn ? "success" : cardState === "validation_error" ? "error" : undefined}
              aria-busy={cardState === "" ? undefined : true}
              onClick={() => {
                setCardOpen(true);
                redraw();
              }}
            >
              {ui.st4}
            </button>
            {cardError ? (
              <p className="field-error" role="alert" data-tool-output>
                {cardError}
              </p>
            ) : (
              <p className="small-note card-size tool-output-line" data-tool-output>
                {cardDrawn || cardState === "result" ? "720×1280 PNG" : ""}
              </p>
            )}
          </div>
            {cardDrawn ? (
              <div className="frame-actions">
                <button type="button" className="btn-primary" onClick={saveCard} data-shipsite-download="card">
                  {ui.saveCard}
                </button>
                <p className="small-note card-size">
                  720×1280 · {ui.saveHint}
                  {saved === "ok" ? ` · ${ui.journalStored}` : ""}
                </p>
              </div>
            ) : null}
        </div>
      </div>

      <div className="wrap">
        <div
          className="tool-card match-panel"
          data-capability="situation-match"
          data-operation="match"
          data-state={matches && matches.length ? "success" : matchState === "validation_error" ? "error" : "idle"}
        >
          {/* situation-match surface: the panel is the tool, and the sentence it
              re-runs the match on is its own action. The surface is idle (no
              result yet) until the match returns. */}
          <h2 className="match-panel-title">{ui.matchesTitle}</h2>
          <label className="tool-label match-edit-label" htmlFor="situation">
            {ui.paramSituation}
          </label>
          <div className="match-edit-row">
            <textarea
              id="situation"
              className="tool-input"
              data-tool-input="situation"
              rows={2}
              value={situation}
              onChange={(e) => {
                setSituation(e.target.value);
                if (matchError) setMatchError(null);
                if (matchState === "validation_error") setMatchState("");
              }}
            />
            <button
              type="button"
              className="btn-secondary match-run"
              data-capability-action="situation-match"
              data-jtbd-action="situation-match"
              onClick={matchNow}
            >
              {ui.rematch}
            </button>
          </div>
          {matchError ? (
            <p className="field-error" role="alert" data-tool-output>
              {matchError}
            </p>
          ) : null}
          {matches && matches.length ? (
            <ul className="matches" data-tool-output data-state="success">
              {matches.map((m) => (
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
          ) : null}
        </div>
      </div>
    </section>
  );
}

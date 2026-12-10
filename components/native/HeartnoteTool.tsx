"use client";

// The one tool: a sentence goes in, three lines and a picture come back, and a
// few notes from the library that sound like the same situation. Everything
// runs in this browser — the reading, the drawing and the journal.

import { useCallback, useEffect, useRef, useState } from "react";
import { CARD_HEIGHT, CARD_WIDTH, cardBlob, cardText, drawCard } from "@/lib/heartnote-card";
import { findNotes, respond } from "@/lib/heartnote";
import type { Palette, Response } from "@/lib/heartnote";
import { addEntry } from "@/lib/journal";
import { trackEvent } from "@/lib/site-events";
import type { ToolStrings } from "@/lib/ui-strings";

type Found = ReturnType<typeof findNotes>[number];
type Phase = "idle" | "working" | "done";

// The status a sample reads on the tool's declared surface: it is set here,
// where the tool says what it is doing, and reported to the page that owns it.
export type ToolState = "idle" | "working" | "result" | "error";

const FALLBACK_PALETTE: Palette = {
  sky: "#0D1A1C",
  deep: "#14282B",
  rain: "#A7B9B7",
  glow: "#E7B366",
  ink: "#EFEAE1",
};

function seedOf(text: string): number {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) % 100000;
  return (hash || 7) / 100000;
}

function intensityOf(text: string): number {
  const length = [...text].length;
  return Math.min(1, 0.2 + Math.min(length, 160) / 200);
}

export function HeartnoteTool({
  t,
  onStateChange,
}: {
  t: ToolStrings;
  onStateChange?: (state: ToolState) => void;
}) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<Response | null>(null);
  const [matches, setMatches] = useState<Found[]>([]);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const timer = useRef<number | null>(null);

  // The window is drawn before anything is written: it is the pane the
  // visitor's own picture will land on, not an empty slot.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawCard(ctx, {
      words: "",
      feeling: "",
      palette: FALLBACK_PALETTE,
      seed: 0.42,
      intensity: 0.35,
    });
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!response) return;
    const palette = (response.theme as { palette?: Palette }).palette ?? FALLBACK_PALETTE;
    const card = {
      words: cardText(text),
      feeling: response.feeling,
      palette,
      seed: seedOf(text),
      intensity: intensityOf(text),
    };
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) drawCard(ctx, card);
    }
    let live = true;
    cardBlob(card).then((blob) => {
      if (live && blob) setCardUrl(URL.createObjectURL(blob));
    });
    return () => {
      live = false;
    };
  }, [response, text]);

  const run = useCallback(
    (event?: React.FormEvent) => {
      event?.preventDefault();
      const result = respond(text);
      if (!result.ok) {
        setError(result.error === "empty" ? t.errEmpty : result.error === "short" ? t.errShort : t.errLong);
        setPhase("idle");
        inputRef.current?.focus();
        return;
      }
      setError(null);
      setPhase("working");
      // The visitor started a note: the site's own log records it, with the
      // length only (never the sentence) so a run can be measured.
      void trackEvent("task_start", { chars: [...text].length });
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        const value = result.value;
        const found = findNotes(text, 3);
        setResponse(value);
        setMatches(found);
        setPhase("done");
        void trackEvent("task_complete", {
          chars: [...text].length,
          matches: found.length,
          lang: value.lang,
        });
        addEntry({
          text: text.trim(),
          lang: value.lang,
          feeling: value.feeling,
          echo: value.echo,
          today: value.today,
          matches: found.map((note) => ({
            text: note.text,
            author: note.author,
            work: note.work,
            source: note.source,
            recorded: note.recorded,
          })),
        });
      }, 380);
    },
    [text, t],
  );

  const ready = text.trim().length > 0;
  const count = [...text].length;
  // The surface the tool samples read: a sample waits for "error" or "result",
  // and a browser error message is the only success it never accepts.
  const matchesState =
    phase === "done"
      ? matches.length > 0
        ? "result"
        : "empty"
      : phase === "working"
        ? "working"
        : error
          ? "error"
          : "idle";
  const responseState: ToolState =
    phase === "done" ? "result" : phase === "working" ? "working" : error ? "error" : "idle";
  // The declared surface lives on the page around the tool; the tool tells it
  // what it is doing (waiting, done, refused) so a sample can read one node.
  useEffect(() => {
    onStateChange?.(responseState);
  }, [onStateChange, responseState]);

  return (
    <div
      // No data-capability here on purpose: the declared surface
      // (heartnote-response) lives on the page wrapper around this tool, and a
      // sample must find exactly one same-page surface. The canvases below
      // still sit inside it, so each card sample reads the whole tool as its
      // scope (input, run button, result picture).
      className="stage"
      data-phase={phase}
      data-state={phase === "done" ? "result" : phase}
    >
      <form className="toolcard" onSubmit={run} noValidate>
        <label className="field-label" htmlFor="heartnote">
          {t.label}
        </label>
        <textarea
          id="heartnote"
          name="note"
          data-tool-input="source"
          ref={inputRef}
          className="field note-field"
          value={text}
          rows={4}
          placeholder={t.placeholder}
          aria-describedby="heartnote-hint heartnote-lang"
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError(null);
          }}
        />
        <div className="field-hints">
          <p className="hint" id="heartnote-hint">
            {t.hint}
          </p>
          <p className="hint" id="heartnote-lang">
            {t.languages}
          </p>
        </div>

        <div className="tool-actions">
          <button
            type="submit"
            className="btn btn-primary"
            data-tool-primary
            data-jtbd-action="respond"
          >
            {phase === "working" ? t.primaryWorking : ready ? t.primaryReady : t.primaryIdle}
          </button>
          <button
            type="button"
            className="link-quiet"
            data-shipsite-example
            onClick={() => {
              setText(t.exampleText);
              setError(null);
              inputRef.current?.focus();
            }}
          >
            {t.example}
          </button>
        </div>

        <p className="counter" aria-live="polite" data-tool-status>
          {count} {t.counter}
        </p>
      </form>

      {/* The response surface is mounted from the first paint, so the tool's
          declared surface exists before any input: it is empty (not shown, not
          announced) until the line lands, then it carries the three lines. */}
      <div
        className="result"
        data-tool-output
        data-state={responseState}
        aria-live="polite"
        aria-hidden={responseState === "idle" ? true : undefined}
        hidden={responseState === "idle" && !error}
      >
        {phase === "done" && response ? (
          <dl className="response">
            <dt>{t.feelingLabel}</dt>
            <dd className="response-line">{response.feeling}</dd>
            <dt>{t.echoLabel}</dt>
            <dd className="response-line echo">{response.echo}</dd>
            <dt>{t.todayLabel}</dt>
            <dd className="response-line">{response.today}</dd>
          </dl>
        ) : null}
        {response && phase === "done" ? <p className="saved">{t.savedLocal}</p> : null}
        {error ? (
          <p className="err" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div
        className="matches"
        data-matches
        data-capability="heartnote-matches"
        data-operation="tool-spec"
        data-state={matchesState}
      >
        <h3>{t.matchesTitle}</h3>
        {phase === "done" && response ? (
          <>
            <p className="matches-count">
              {matches.length} {t.matchesOne}
            </p>
            {matches.length > 0 ? (
              matches.map((note, index) => (
                <article className="match" data-match key={`${note.recorded ?? ""}-${index}`}>
                  <blockquote>{note.text}</blockquote>
                  <p className="match-meta">
                    {note.author ? <span>{note.author}</span> : null}
                    {note.source ? (
                      <a href={note.source} target="_blank" rel="noopener noreferrer">
                        {note.work ?? t.matchWork}
                      </a>
                    ) : note.work ? (
                      <span>{note.work}</span>
                    ) : null}
                  </p>
                </article>
              ))
            ) : (
              <p>{t.matchesNone}</p>
            )}
          </>
        ) : (
          <p className="matches-pending">{t.matchesPending}</p>
        )}
      </div>

      <div
        className="card-column"
        data-capability="heartnote-image"
        data-operation="tool-spec"
        data-state={phase === "done" ? "result" : "idle"}
      >
        <figure className="window" data-enter={phase === "done" ? "true" : undefined}>
          <canvas
            className="window-card"
            ref={canvasRef}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            role="img"
            aria-label={t.cardAlt}
            data-card-text={phase === "done" ? cardText(text) : ""}
            data-state={phase}
          />
          <figcaption>
            {phase === "done" ? t.cardCaptionResult : t.cardCaptionIdle}
          </figcaption>
        </figure>
        {phase === "done" && cardUrl ? (
          <a
            className="btn btn-dl"
            href={cardUrl}
            download="same-rain-card.png"
            data-tool-download
            onClick={() => {
              void trackEvent("export", { format: "png", width: CARD_WIDTH, height: CARD_HEIGHT });
            }}
          >
            {t.downloadCard}
          </a>
        ) : null}
      </div>
    </div>
  );
}

export default HeartnoteTool;

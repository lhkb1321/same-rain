"use client";

import { useEffect, useState } from "react";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";

type Ui = ReturnType<typeof uiStringsFor>;

type Entry = {
  id: string;
  at: string;
  note: string;
  emotion: string;
  rewrite: string;
  kinds: { kind: string; name: string }[];
};

const JOURNAL_KEY = "same-rain.journal.v1";

const WHEN = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * The journal lives in this browser and nowhere else: it reads the same
 * localStorage key the tool writes, lists the entries newest first and can
 * delete one or all of them. No request leaves the page.
 */
export default function JournalEntries({ ui }: { ui: Ui }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOURNAL_KEY);
      const list = raw ? (JSON.parse(raw) as Entry[]) : [];
      setEntries(Array.isArray(list) ? list : []);
    } catch {
      setEntries([]);
    }
  }, []);

  function write(next: Entry[]) {
    setEntries(next);
    try {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    } catch {
      /* storage full or blocked: the list still updates in this view */
    }
  }

  function remove(id: string) {
    write((entries ?? []).filter((e) => e.id !== id));
  }

  function clearAll() {
    setCleared(true);
    write([]);
  }

  if (entries === null) return null;

  return (
    <section className="journal-panel" aria-labelledby="journal-title">
      <div className="journal-head">
        <h2 className="h2" id="journal-title">
          {ui.journalTitle}
        </h2>
        {entries.length ? (
          <p className="small">{formatMessage(ui.journalCount, { n: entries.length })}</p>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <p className="prose journal-empty">{cleared ? ui.journalCleared : ui.journalEmpty}</p>
      ) : (
        <>
          <ul className="journal-list">
            {entries.map((e) => (
              <li className="journal-entry" key={e.id}>
                <div className="journal-when">
                  <time dateTime={e.at}>{WHEN.format(new Date(e.at))}</time>
                  {e.kinds?.length ? (
                    <span className="journal-kinds">{e.kinds.map((k) => k.name).join("、")}</span>
                  ) : null}
                </div>
                <p className="journal-emotion">{e.emotion}</p>
                <p className="journal-rewrite">{e.rewrite}</p>
                <p className="journal-note">{e.note}</p>
                <button
                  type="button"
                  className="link-quiet"
                  onClick={() => remove(e.id)}
                  aria-label={`${ui.journalDelete}：${e.emotion}`}
                >
                  {ui.journalDelete}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-secondary journal-clear" onClick={clearAll}>
            {ui.journalClear}
          </button>
        </>
      )}
    </section>
  );
}

"use client";

// The journal is the tool of /journal/: it reads what the writing box kept on
// this device and lets the visitor delete a line or the whole file. Nothing
// here talks to a server, because there is nothing on the server to talk to.

import { useCallback, useEffect, useState } from "react";
import { clearJournal, readJournal, removeEntry } from "@/lib/journal";
import type { JournalEntry } from "@/lib/journal";
import type { UiStrings } from "@/lib/ui-strings";

function dayOf(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function JournalTool({ t }: { t: UiStrings["journal"] }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [status, setStatus] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback((next?: string) => {
    const list = readJournal();
    setEntries(list);
    if (next !== undefined) setStatus(next);
    else setStatus(`${list.length} ${t.count}`);
  }, [t.count]);

  useEffect(() => {
    refresh();
    setMounted(true);
  }, [refresh]);

  const remove = (id: string) => {
    removeEntry(id);
    refresh();
  };

  const clear = () => {
    if (typeof window !== "undefined" && !window.confirm(t.clearConfirm)) return;
    clearJournal();
    refresh(t.empty);
  };

  return (
    <div className="toolcard journal-tool" data-capability="heartnote-journal" data-operation="tool-spec">
      <div className="tool-actions journal-actions">
        <a className="btn btn-primary" href="/#heartnote">
          {t.writeNow}
        </a>
        {entries.length > 0 ? (
          <button type="button" className="btn btn-outline" data-journal-clear onClick={clear}>
            {t.clear}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-outline"
            data-journal-clear
            aria-disabled="true"
            onClick={clear}
          >
            {t.clear}
          </button>
        )}
      </div>

      <p className="tool-status" data-journal-status role="status" aria-live="polite">
        {status}
      </p>

      {mounted && entries.length === 0 ? (
        <div className="empty" data-journal-empty>
          <h2>{t.empty}</h2>
          <p>{t.emptyBody}</p>
        </div>
      ) : null}

      {entries.length > 0 ? (
        <ul className="archive">
          {entries.map((entry) => (
            <li className="archive-item" key={entry.id}>
              <p className="archive-meta">
                {t.entryMeta} <time dateTime={entry.at}>{dayOf(entry.at)}</time>
              </p>
              <p className="archive-text">{entry.text}</p>
              <p className="archive-echo">
                <strong>{entry.feeling}</strong> · {entry.echo}
              </p>
              <p className="archive-today">{entry.today}</p>
              {entry.matches.length > 0 ? (
                <p className="archive-meta">
                  {entry.matches.length} {t.title}
                </p>
              ) : null}
              <div className="archive-actions">
                <button type="button" className="link-quiet" onClick={() => remove(entry.id)}>
                  {t.remove}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="hint">{t.saved}</p>
    </div>
  );
}

export default JournalTool;

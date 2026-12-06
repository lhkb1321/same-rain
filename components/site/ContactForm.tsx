"use client";

import { useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

type Ui = ReturnType<typeof uiStringsFor>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The site's one contact form. It posts the message to this site's own Worker,
 * which keeps it, and says in the status line whether it was stored.
 * The fields, names and the status line are the contract QA drives.
 */
export default function ContactForm({ ui, compact = false }: { ui: Ui; compact?: boolean }) {
  // The ids are the tool spec's own (topic / message / reply), stable and
  // never React-generated: the acceptance sample fills them by id.
  const [topic, setTopic] = useState("rewrite");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [note, setNote] = useState("");

  const topics = [
    { value: "rewrite", label: ui.topicRewrite },
    { value: "source", label: ui.topicSource },
    { value: "delete", label: ui.topicDelete },
    { value: "how", label: ui.topicHow },
  ];

  async function send() {
    const text = message.trim();
    if (!text) {
      setState("error");
      setNote(ui.contactEmpty);
      return;
    }
    if (!EMAIL.test(email.trim())) {
      setState("error");
      setNote(ui.contactBadEmail);
      return;
    }
    setState("sending");
    setNote(ui.contactSending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, message: text, email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { stored?: boolean; ok?: boolean };
      if (res.ok && (data.stored || data.ok)) {
        setState("ok");
        setNote(ui.contactOk);
        setMessage("");
      } else {
        setState("error");
        setNote(ui.contactErr);
      }
    } catch {
      setState("error");
      setNote(ui.contactErr);
    }
  }

  return (
    <form
      className={compact ? "form-card form-card--compact" : "form-card"}
      data-shipsite-contact
      data-capability="contact-message"
      data-operation="send"
      data-state={state === "ok" ? "success" : state === "error" ? "error" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <div className="form-row">
        <label className="form-label" htmlFor="topic">
          {ui.contactTopic}
        </label>
        <div className="select-wrap">
          <select
            className="field"
            id="topic"
            data-tool-input="topic"
            name="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {topics.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="message">
          {ui.contactMessage}
        </label>
        <textarea
          className="field field-area"
          id="message"
          data-tool-input="message"
          name="message"
          rows={6}
          placeholder={ui.contactMessagePlaceholder}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="reply">
          {ui.contactEmail}
        </label>
        <input
          className="field"
          id="reply"
          data-tool-input="reply"
          name="reply"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <button
        className="btn-primary form-send"
        type="submit"
        data-tool-primary="start"
        data-jtbd-action="contact-message"
        data-shipsite-action="contact-send"
        aria-busy={state === "sending"}
      >
        {state === "sending" ? ui.contactSending : ui.contactSend}
      </button>

      <p
        className={state === "error" ? "form-status form-status--error" : "form-status"}
        data-shipsite-status
        data-tool-output
        data-state={state === "ok" ? "success" : state === "error" ? "error" : undefined}
        role="status"
        aria-live="polite"
      >
        {note}
      </p>
    </form>
  );
}

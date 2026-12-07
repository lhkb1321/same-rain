"use client";

// The contact form. It posts to the site's own Worker, which keeps the message
// in D1 and answers whether it was stored; the status line says which.

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Props = { t: UiStrings["contact"] };

type State = "idle" | "sending" | "sent" | "failed";

export function ContactForm({ t }: Props) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!email || !message) {
      setError(!email ? t.emailInvalid : t.required);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t.emailInvalid);
      return;
    }
    if (message.length < 4) {
      setError(t.messageShort);
      return;
    }

    setError(null);
    setState("sending");
    setStatus(t.sending);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email,
          topic: String(data.get("topic") ?? "general"),
          message,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean };
      if (!response.ok || !body.ok) throw new Error(String(response.status));
      setState("sent");
      setStatus(t.sent);
      form.reset();
    } catch {
      setState("failed");
      setStatus(t.failed);
    }
  };

  return (
    <form className="form contact-form" data-shipsite-contact onSubmit={submit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="contact-name">
          {t.name}
        </label>
        <input className="field" id="contact-name" name="name" type="text" autoComplete="name" aria-describedby="contact-name-hint" />
        <p className="hint" id="contact-name-hint">
          {t.nameHint}
        </p>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="contact-email">
          {t.email}
        </label>
        <input
          className="field"
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-describedby="contact-email-hint"
        />
        <p className="hint" id="contact-email-hint">
          {t.emailHint}
        </p>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="contact-topic">
          {t.topic}
        </label>
        <select className="field" id="contact-topic" name="topic" defaultValue="general">
          {t.topicOptions.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field field-wide">
        <label className="field-label" htmlFor="contact-message">
          {t.message}
        </label>
        <textarea className="field" id="contact-message" name="message" rows={6} required aria-describedby="contact-message-hint" />
        <p className="hint" id="contact-message-hint">
          {t.messageHint}
        </p>
      </div>

      {error ? (
        <p className="err" role="alert">
          {error}
        </p>
      ) : null}

      <div className="tool-actions">
        <button className="btn btn-primary" type="submit" aria-busy={state === "sending" ? "true" : undefined}>
          {state === "sending" ? t.sending : t.submit}
        </button>
      </div>

      <p className="status" data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}

export default ContactForm;

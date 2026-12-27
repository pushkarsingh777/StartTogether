"use client";

import { useEffect, useRef, useState } from "react";

const QUESTIONS = [
  { ask: "What problem are you solving, and how do people handle it today?", help: "We’ll look for real complaints and the workarounds people use now." },
  { ask: "Who exactly has this problem, and where are they?", help: "We’ll suggest two or three customer groups and which to start with." },
  { ask: "What is your solution, and how does it work?", help: "" },
  { ask: "Which alternatives do you know, and why would people switch to you?", help: "We’ll look for at least 10 competitors and show how your idea differs from each." },
  { ask: "How will you make money, and at roughly what price?", help: "We’ll find what similar products charge and suggest a starting price." },
];
const KEY = "start-together:answers";
const MIN = 15;

type Answer = { text: string; unknown: boolean };
const EMPTY: Answer[] = QUESTIONS.map(() => ({ text: "", unknown: false }));

function load(): Answer[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!Array.isArray(saved)) return EMPTY;
    return EMPTY.map((_, i) => ({ text: String(saved[i]?.text ?? ""), unknown: i !== 2 && saved[i]?.unknown === true }));
  } catch {
    return EMPTY;
  }
}

export default function Intake() {
  const [answers, setAnswers] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setAnswers(load()), []);

  const update = (change: Partial<Answer>) => {
    const next = answers.map((a, i) => (i === step ? { ...a, ...change } : a));
    setAnswers(next);
    setError("");
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };
  const go = (to: number) => {
    setError("");
    setStep(to);
    requestAnimationFrame(() => heading.current?.focus());
  };

  if (step === QUESTIONS.length) {
    return (
      <div className="card">
        <h3 ref={heading} tabIndex={-1}>All five questions are answered</h3>
        <ol className="review">
          {QUESTIONS.map((q, i) => (
            <li key={q.ask}>
              <strong>{q.ask}</strong>
              <span>{answers[i].unknown ? "Not sure yet. The agent will research this." : answers[i].text}</span>
              <button type="button" className="link" onClick={() => go(i)} aria-label={`Edit answer ${i + 1}`}>Edit</button>
            </li>
          ))}
        </ol>
        <p className="notice">
          {saved ? "Your answers are saved in this browser only." : "This browser blocked saving, so keep this page open."}{" "}
          The Validator isn’t open yet, so nothing has been sent.
        </p>
      </div>
    );
  }

  const { ask, help } = QUESTIONS[step];
  const answer = answers[step];
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        if (!answer.unknown && answer.text.trim().length < MIN) {
          setError(help ? "Write a full sentence, or choose “I don’t know”." : "Write a full sentence. We need this one to judge the idea.");
          field.current?.focus();
          return;
        }
        go(step + 1);
      }}
    >
      <div className="dots" role="img" aria-label={`Question ${step + 1} of ${QUESTIONS.length}`}>
        {QUESTIONS.map((q, i) => <i key={q.ask} data-on={i <= step} />)}
      </div>
      <h3 ref={heading} tabIndex={-1}><label htmlFor="answer">{ask}</label></h3>
      <textarea
        id="answer" ref={field} rows={4} maxLength={1500}
        value={answer.unknown ? "" : answer.text}
        disabled={answer.unknown}
        placeholder={answer.unknown ? help : ""}
        aria-invalid={!!error} aria-describedby="answer-error"
        onChange={(e) => update({ text: e.target.value })}
      />
      <p id="answer-error" className="error" role="alert">{error}</p>
      {help ? (
        <label className="check">
          <input type="checkbox" checked={answer.unknown} onChange={(e) => update({ unknown: e.target.checked })} />
          I don’t know, research it for me
        </label>
      ) : (
        <p className="check">This is the one question only you can answer.</p>
      )}
      <div className="actions">
        <button className="button">{step === QUESTIONS.length - 1 ? "Review answers" : "Next question"}</button>
        {step > 0 && <button type="button" className="link" onClick={() => go(step - 1)}>Back</button>}
      </div>
    </form>
  );
}

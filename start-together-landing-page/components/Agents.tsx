"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import SceneBoundary from "./SceneBoundary";

const Morph = dynamic(() => import("./Morph"), { ssr: false });

const STEPS = [
  { name: "", title: "It starts as a rough idea", text: "Answer five questions about it. If you don’t know an answer, say so and we’ll research it.", gives: [], gate: "" },
  {
    name: "Validator", title: "Is it worth building?",
    text: "Digs into the problem, rivals, prices, market and risks, then gives you a straight judgement. Sometimes that’s a no.",
    gives: ["Judgement with sources", "10+ rivals searched for", "The gap you could fill"],
    gate: "You approve the idea and the first feature list",
  },
  {
    name: "Builder", title: "Now make it real",
    text: "Turns the approved idea into a working web app, tests it, and hands you a private preview to click through.",
    gives: ["Preview you can use", "Code you own", "Commit to your GitHub"],
    gate: "You approve the exact code before it’s committed",
  },
  {
    name: "Marketer", title: "Get people to notice",
    text: "Writes from the same approved idea, so the posts match the product you actually made.",
    gives: ["LinkedIn posts", "Instagram captions", "Landing page and blog copy"],
    gate: "You approve or edit every post",
  },
];

export default function Agents() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef(0);

  useEffect(() => {
    const steps = [...section.current!.querySelectorAll("article")];
    const read = () => {
      // Which step is nearest the reading line, as a number between 0 and 3.
      const line = innerHeight * (innerWidth <= 900 ? 0.72 : 0.5);
      const centres = steps.map((s) => { const b = s.getBoundingClientRect(); return b.top + b.height / 2; });
      let at = 0;
      for (let i = 0; i < centres.length - 1; i++) at += Math.min(1, Math.max(0, (line - centres[i]) / (centres[i + 1] - centres[i])));
      const whole = Math.floor(at), part = at - whole;
      const t = Math.min(1, Math.max(0, (part - 0.25) / 0.5));
      stage.current = whole + t * t * (3 - 2 * t);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);

  return (
    <section id="agents" className="agents" ref={section} aria-label="How it works">
      <div className="morph-pin"><SceneBoundary><Morph stage={stage} /></SceneBoundary></div>
      <div className="steps">
        {STEPS.map((s) => (
          <article key={s.title}>
            {s.name && <p className="who">{s.name}</p>}
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            {s.gives.length > 0 && <ul>{s.gives.map((g) => <li key={g}>{g}</li>)}</ul>}
            {s.gate && <p className="gate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{s.gate}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

"use client";

import dynamic from "next/dynamic";
import DotWord from "./DotWord";
import SceneBoundary from "./SceneBoundary";

const Gallery = dynamic(() => import("./Gallery"), { ssr: false });

export default function Hero() {
  return (
    <section className="hero">
      <SceneBoundary><Gallery /></SceneBoundary>
      <div className="hero-copy">
        <h1 aria-label="Get your idea checked, built and launched">
          <span aria-hidden="true">Get your idea</span>
          <DotWord className="live-word" words={["checked", "built", "launched"]} />
        </h1>
        <p>Three AI agents do the research, the code and the launch posts. You make the calls.</p>
        <div className="actions">
          <a className="button" href="#start">Check my idea</a>
          <a className="button ghost" href="#agents">See how it works</a>
        </div>
      </div>
    </section>
  );
}

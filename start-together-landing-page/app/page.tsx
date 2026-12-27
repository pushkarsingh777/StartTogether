import Link from "next/link";
import type { CSSProperties } from "react";
import Agents from "@/components/Agents";
import DotWord from "@/components/DotWord";
import Hero from "@/components/Hero";
import Intake from "@/components/Intake";

const PROMISE = "You bring the idea. Agents dig up the evidence, write the code and draft the launch. At every step it stops and waits for you, because it’s your startup and nothing ships without your yes.";

const RIVALS = [
  ["Mess near campus", "Substitute", "Fixed menu, no pausing", "Strong"],
  ["Food delivery apps", "Indirect", "Daily cost adds up", "Strong"],
  ["Local tiffin services", "Direct", "Orders by phone only", "Weak"],
  ["Cooking in the hostel", "Substitute", "Often not allowed", "Strong"],
];

const FAQ = [
  ["What if I can’t answer all five questions?", "Choose “I don’t know” and the Validator researches it for you. The only one you must answer is what your solution is."],
  ["Will it just tell me my idea is great?", "No. The judgement can be “not worth it” or “not enough evidence”. A separate step argues against your idea before the judgement is made."],
  ["Can I trust the research?", "Each finding links to its source, and quotes are checked against the page they came from. Anything unproven is labelled as an assumption. Web research can’t prove demand, so the report also suggests ways to test it with real customers."],
  ["Can the agents publish anything without me?", "No. Code reaches GitHub only after you approve it, and posts are yours to copy and publish."],
];

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a className="logo" href="#main">start-together</a>
        <nav aria-label="Main">
          <a href="#agents">How it works</a>
          <a href="#report">Sample report</a>
          <a href="#faq">FAQ</a>
        </nav>
        <Link className="nav-link" href="/signin">Sign in</Link>
        <Link className="button small" href="/signup">Sign up</Link>
      </header>

      <main id="main">
        <Hero />

        <section className="promise">
          <p>{PROMISE.split(" ").map((word, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{word} </span>)}</p>
        </section>

        <Agents />

        <section id="report" className="band">
          <div className="head">
            <h2>The honest answer, with receipts</h2>
            <p>A sample of the Validator’s report. This idea and its findings are made up.</p>
          </div>
          <div className="bento">
            <div className="tile verdict">
              <p>Tiffin subscription for hostel students</p>
              <strong>Worth&nbsp;it, with changes</strong>
              <p>Medium confidence. Students dislike fixed mess menus, but local tiffin services already cover delivery.</p>
            </div>
            <div className="tile gap">
              <h3>The gap</h3>
              <p className="big">Nobody lets students pause meals for a day without losing money.</p>
              <p>Lead with that, not with home-style food.</p>
            </div>
            <div className="tile said">
              <div><h3>You said</h3><p className="big">“There’s no competition.”</p></div>
              <div><h3>We found</h3><p className="big">Four rivals, one of them direct.</p></div>
            </div>
            <div className="tile rivals">
              <h3>How your idea compares</h3>
              <table>
                <thead><tr><th scope="col">Alternative</th><th scope="col">Type</th><th scope="col">Weakness</th><th scope="col">Your edge</th></tr></thead>
                <tbody>
                  {RIVALS.map(([name, type, weakness, edge]) => (
                    <tr key={name}><th scope="row">{name}</th><td data-l="Type">{type}</td><td data-l="Weakness">{weakness}</td><td data-l="Your edge"><b className={edge.toLowerCase()}>{edge}</b></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tile test">
              <h3>Test this next</h3>
              <p className="big">Ask 10 students to prepay for a week.</p>
              <div className="heads" role="img" aria-label="Goal: at least 3 of 10 students say yes">
                {Array.from({ length: 10 }, (_, i) => <i key={i} data-on={i < 3} />)}
              </div>
              <p>Fewer than three say yes? Rethink the price.</p>
            </div>
          </div>
        </section>

        <section id="start" className="band start">
          <div className="head">
            <h2>Five questions. Then we dig.</h2>
            <p>Not sure about one? Say so and the Validator will find out for you.</p>
          </div>
          <Intake />
        </section>

        <section id="faq" className="band faq">
          <h2>Fair questions</h2>
          <div>
            {FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
      </main>

      <footer>
        <DotWord className="footer-word" words={["start-together"]} density={17} />
        <nav aria-label="Footer">
          <a href="#agents">How it works</a><a href="#report">Sample report</a><a href="#start">Check my idea</a>
        </nav>
      </footer>
    </>
  );
}

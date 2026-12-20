"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";


// ✏️ Edit these lines to make it yours
const LINES = [
  "I've been meaning to ask you something.",
  "Every day with you feels a little easier and a lot brighter.",
  "So I'll just say it.",
];
const QUESTION = "Will you be my Girlfriend?";
const YES_GIF = "/yes.gif";
const YES_MESSAGE = "I think this is where my favourite chapter begins.";
const YES_SUBTEXT = "Then let this be the beginning of something beautiful. I don’t know what tomorrow holds, but I’m really glad I get to find out with you. ❤️";

const NO_TEXTS = [
  "No", // first label, before any dodge
  "Are you sure?",
  "Pakka?",
  "Soch le feri",
  "No = Yes in my dictionary",
  "Error 404: No not found",
  "Button is shy, try again",
  "No is on vacation",
  "My heart says no to your no",
  "Invalid option",
  "Try again but with feeling",
  "That no had a typo",
  "No is loading... never loads",
  "No ran away (literally)",
  "Sorry, you can only say yes",
  "No is illegal here",
  "Think about brother's happiness",
  "No + No = Yes?",
  "Are you rejecting or blushing?",
  "No button is tired, click yes",
  "This no is expired",
  "No is too mainstream",
  "Be a rebel, click yes",
  "Your finger slipped, right?",
  "No needs permission",
  "No is under maintenance",
  "Plot twist: No means Yes",
  "No is allergic to you",
  "No has left the chat",
  "No? I didn't hear that",
  "Rejected your rejection",
  "No is not in syllabus",
  "Yes is cuter though",
  "No button filed a resignation",
  "Nice try, again",
  "No is buffering",
  "System only accepts Yes",
  "No got cold feet",
  "Say yes for Feb 14",
  "No is scared of commitment, oops opposite",
  "No is playing hide and seek",
  "Are you sure sure?",
  "Double sure?",
  "Triple sure? Nope",
  "99% say yes, be the 99%",
  "No is banned",
  "No is glitching",
  "No is shy, it moved",
  "Oops wrong button",
  "Yes is waiting for you",
  "No = Yes with extra steps",
  "You misclicked, I know",
  "No is out of stock",
  "Only yes in store today",
  "No needs a software update",
  "Your heart says yes tho",
  "No is not an option (literally)",
  "Nice joke, now click yes",
  "No had network issue",
  "No is on airplane mode",
  "Valentine hates No",
  "Brother will be sad if no",
  "No is too expensive",
  "Yes is free",
  "No is cancelled",
  "Uno reverse: No -> Yes",
  "No just self-destructed",
  "No is fake news",
  "Reconsider, wookieeee style",
  "No is not aesthetic",
  "Yes is aesthetic",
  "No is having second thoughts",
  "No is blushing, can't click",
  "Ask your heart again",
  "No button is on a break",
  "Cupid rejected your no",
  "No is not valentine approved",
  "That was a practice no, real one is yes",
  "No is not allowed past 11pm",
  "Yes looks better on you",
  "No is ghosting you now",
  "No got rejected, ironic",
  "No is not invited",
  "You meant yes, right?",
  "No is under review",
  "Review failed, click yes",
  "No is too heavy, floats away",
  "No is allergic to Feb 14",
  "Yes is destiny",
  "No is a typo, autocorrected to yes",
  "No is in another castle",
  "Try no again for surprise",
  "Surprise: still no no",
  "Okay last chance... still yes only",
  "No is taking a nap",
  "No is dreaming of yes",
  "No is not your type",
  "Yes is your type",
  "No left, yes stayed",
  "Final boss: say yes",
  "See? You were meant to say yes.",
];

type Stage = "story" | "ask" | "yes";

export default function Page() {
  const [stage, setStage] = useState<Stage>("story");
  const [line, setLine] = useState(0);
  const [name, setName] = useState("");
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const noRef = useRef<HTMLButtonElement>(null);

  // Personalise with ?name=Her
  useEffect(() => {
    setName(new URLSearchParams(window.location.search).get("name") ?? "");
  }, []);

  const next = () => (line < LINES.length - 1 ? setLine(line + 1) : setStage("ask"));

  const yesRef = useRef<HTMLButtonElement>(null);

  // The part of the screen the person can actually see right now
  const visibleArea = () => {
    const vv = window.visualViewport;
    return {
      left: vv?.offsetLeft ?? 0,
      top: vv?.offsetTop ?? 0,
      width: vv?.width ?? document.documentElement.clientWidth,
      height: vv?.height ?? window.innerHeight,
    };
  };

  const dodge = () => {
    const btn = noRef.current;
    const w = btn?.offsetWidth ?? 120;
    const h = btn?.offsetHeight ?? 48;
    const pad = 12;
    const area = visibleArea();
    const yes = yesRef.current?.getBoundingClientRect();

    const maxX = Math.max(area.width - w - pad * 2, 0);
    const maxY = Math.max(area.height - h - pad * 2, 0);

    // Pick a random spot inside the visible screen that doesn't cover Yes
    let x = area.left + pad, y = area.top + pad;
    for (let i = 0; i < 20; i++) {
      x = area.left + pad + Math.random() * maxX;
      y = area.top + pad + Math.random() * maxY;
      const overlapsYes =
        yes && x < yes.right + 12 && x + w > yes.left - 12 && y < yes.bottom + 12 && y + h > yes.top - 12;
      if (!overlapsYes) break;
    }
    setPos({ x, y });
    setDodges((d) => d + 1);
  };

  // Keep the page from scrolling while the question is showing
  useEffect(() => {
    if (stage !== "ask") return;
    const html = document.documentElement;
    html.classList.add("no-scroll");
    return () => html.classList.remove("no-scroll");
  }, [stage]);

  // Keep the No button fully inside the visible screen (its size changes with its text)
  const clampToView = () => {
    const btn = noRef.current;
    if (!btn) return;
    const area = visibleArea();
    const w = btn.offsetWidth;
    const h = btn.offsetHeight;
    const pad = 12;
    setPos((p) => {
      if (!p) return p;
      const x = Math.min(Math.max(p.x, area.left + pad), area.left + Math.max(area.width - w - pad, pad));
      const y = Math.min(Math.max(p.y, area.top + pad), area.top + Math.max(area.height - h - pad, pad));
      return x === p.x && y === p.y ? p : { x, y };
    });
  };

  // After every text change, re-check before the screen repaints
  useLayoutEffect(() => {
    clampToView();
  }, [dodges]);

  // On resize / rotate / browser bar changes
  useEffect(() => {
    if (!pos) return;
    window.addEventListener("resize", clampToView);
    window.visualViewport?.addEventListener("resize", clampToView);
    return () => {
      window.removeEventListener("resize", clampToView);
      window.visualViewport?.removeEventListener("resize", clampToView);
    };
  }, [pos !== null]);

  const hearts = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => {
        const rose = Math.random() < 0.4; // about 4 in 10 are roses
        return {
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 2.5,
          duration: 4 + Math.random() * 4,
          rose,
          size: rose ? 16 + Math.random() * 14 : 16 + Math.random() * 28,
        };
      }),
    []
  );

  const yesScale = Math.min(1 + dodges * 0.08, 1.5);

  const noButton = (
    <button
      ref={noRef}
      className="btn btn-no"
      style={pos ? { position: "fixed", left: pos.x, top: pos.y } : undefined}
      onPointerEnter={dodge}
      onPointerDown={(e) => {
        e.preventDefault();
        dodge();
      }}
      onClick={(e) => {
        e.preventDefault();
        dodge();
      }}
    >
      {NO_TEXTS[Math.min(dodges, NO_TEXTS.length - 1)]}
    </button>
  );

  return (
    <main className="stage">
      {stage === "story" && (
        <section className="card" key={line}>
          <p className="story">{LINES[line]}</p>
          <button className="btn btn-soft" onClick={next}>
            {line < LINES.length - 1 ? "Keep reading" : "Okay, ask me"}
          </button>
        </section>
      )}

      {stage === "ask" && (
        <section className="card">
          <h1 className="question">
            {name ? `${name}, ` : ""}
            {name ? QUESTION.charAt(0).toLowerCase() + QUESTION.slice(1) : QUESTION}
          </h1>
          <div className="actions">
            <button
              ref={yesRef}
              className="btn btn-yes"
              style={{ transform: `scale(${yesScale})` }}
              onClick={() => setStage("yes")}
            >
              Yes
            </button>
            {pos ? createPortal(noButton, document.body) : noButton}
            {pos && <span className="no-placeholder" aria-hidden />}
          </div>
        </section>
      )}

      {stage === "yes" && (
        <>
          <section className="card">
            {YES_GIF && <img className="yes-gif" src={YES_GIF} alt="" />}
            <h1 className="question question-yes">{YES_MESSAGE}</h1>
            <p className="story story-yes">{YES_SUBTEXT}</p>
          </section>
          <div className="hearts" aria-hidden>
            {hearts.map((h) => (
              <span
                key={h.id}
                style={{
                  left: `${h.left}%`,
                  fontSize: h.size,
                  animationDelay: `${h.delay}s`,
                  animationDuration: `${h.duration}s`,
                }}
              >
                {h.rose ? "🌹" : "♥"}
              </span>
            ))}
          </div>
        </>
      )}
    </main>

  );
}

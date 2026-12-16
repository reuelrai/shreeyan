"use client";

import { useEffect, useMemo, useRef, useState } from "react";

// ✏️ Edit these lines to make it yours
const LINES = [
  "I've been meaning to ask you something.",
  "Every day with you feels a little easier and a lot brighter.",
  "So I'll just say it.",
];
const QUESTION = "Will you be my Valentine?";
const YES_MESSAGE = "You just made my whole year.";
const YES_SUBTEXT = "Dinner is on me. Wear something comfy.";
const NO_TEXTS = ["No", "Are you sure?", "Really?", "Think again", "Please?", "Last chance", "You can't catch me"];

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

  const dodge = () => {
    const btn = noRef.current;
    const w = btn?.offsetWidth ?? 120;
    const h = btn?.offsetHeight ?? 48;
    const pad = 16;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const yes = yesRef.current?.getBoundingClientRect();

    // Pick a random spot that doesn't sit on top of the Yes button
    let x = pad, y = pad;
    for (let i = 0; i < 15; i++) {
      x = pad + Math.random() * Math.max(vw - w - pad * 2, 0);
      y = pad + Math.random() * Math.max(vh - h - pad * 2, 0);
      const overlapsYes =
        yes && x < yes.right + 12 && x + w > yes.left - 12 && y < yes.bottom + 12 && y + h > yes.top - 12;
      if (!overlapsYes) break;
    }
    setPos({ x, y });
    setDodges((d) => d + 1);
  };

  const hearts = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2.5,
        duration: 4 + Math.random() * 4,
        size: 16 + Math.random() * 28,
      })),
    []
  );

  const yesScale = Math.min(1 + dodges * 0.12, 2);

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
            {pos && <span className="no-placeholder" aria-hidden />}
          </div>
        </section>
      )}

      {stage === "yes" && (
        <>
          <section className="card">
            <h1 className="question">{YES_MESSAGE}</h1>
            <p className="story">{YES_SUBTEXT}</p>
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
                ♥
              </span>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

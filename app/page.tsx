"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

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

  // If the screen resizes or rotates, pull the No button back into view
  useEffect(() => {
    if (!pos) return;
    const clamp = () => {
      const area = visibleArea();
      const w = noRef.current?.offsetWidth ?? 120;
      const h = noRef.current?.offsetHeight ?? 48;
      setPos((p) =>
        p && {
          x: Math.min(Math.max(p.x, area.left + 12), area.left + Math.max(area.width - w - 12, 12)),
          y: Math.min(Math.max(p.y, area.top + 12), area.top + Math.max(area.height - h - 12, 12)),
        }
      );
    };
    window.addEventListener("resize", clamp);
    window.visualViewport?.addEventListener("resize", clamp);
    return () => {
      window.removeEventListener("resize", clamp);
      window.visualViewport?.removeEventListener("resize", clamp);
    };
  }, [pos !== null]);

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

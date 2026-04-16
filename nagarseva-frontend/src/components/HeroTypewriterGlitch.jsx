import { useEffect, useMemo, useState } from "react";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function HeroTypewriterGlitch({ words, className = "" }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const safeWords = useMemo(
    () => (Array.isArray(words) && words.length ? words : ["change"]),
    [words],
  );

  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const currentWord = safeWords[wordIndex % safeWords.length];
    const doneTyping = !isDeleting && charIndex === currentWord.length;
    const doneDeleting = isDeleting && charIndex === 0;
    const speed = doneTyping ? 900 : isDeleting ? 36 : 68;

    const timer = setTimeout(() => {
      if (doneTyping) {
        setIsDeleting(true);
        return;
      }

      if (doneDeleting) {
        setWordIndex((i) => (i + 1) % safeWords.length);
        setIsDeleting(false);
        return;
      }

      const delta = isDeleting ? -1 : 1;
      setCharIndex((n) => Math.max(0, Math.min(currentWord.length, n + delta)));
    }, speed);
    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, safeWords, wordIndex, prefersReducedMotion]);

  const currentWord = safeWords[wordIndex % safeWords.length];
  const visibleText = prefersReducedMotion
    ? safeWords.join(" / ")
    : currentWord.slice(0, charIndex);
  const glitch = !prefersReducedMotion && !isDeleting && charIndex === currentWord.length;

  return (
    <span
      className={`ns-typewriter ${glitch ? "ns-glitch" : ""} ${className}`}
      data-text={visibleText}
    >
      {visibleText}
      {!prefersReducedMotion ? <span className="ns-caret" /> : null}
    </span>
  );
}

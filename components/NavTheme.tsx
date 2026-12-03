"use client";
import { useEffect } from "react";

/** Dark glass nav over the night hero, light nav over white sections, like brandcontext.ai. */
export default function NavTheme() {
  useEffect(() => {
    const nav = document.getElementById("nav");
    const hero = document.getElementById("top");
    if (!nav || !hero) return;
    const update = () => nav.classList.toggle("on-night", hero.getBoundingClientRect().bottom > 70);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}

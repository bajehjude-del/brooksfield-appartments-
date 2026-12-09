"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("brooksfield-theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = getInitialTheme();
    applyTheme(t);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(t);
    setMounted(true);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("brooksfield-theme", next);
    applyTheme(next);
  };

  if (!mounted) {
    return <button className={`w-9 h-9 rounded-full border border-[#dddddd] ${className}`} aria-label="Toggle theme" />;
  }

  return (
    <button
      onClick={toggle}
      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${theme === "dark" ? "bg-[#1f1f1f] border-[#444] text-[#f5f5f5] hover:bg-[#2a2a2a]" : "bg-white border-[#dddddd] text-[#222] hover:bg-[#f7f7f7]"} ${className}`}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

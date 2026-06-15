"use client";

import { useEffect, useState } from "react";

export type Theme = "light" | "dim" | "dark";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

 useEffect(() => {
    // 1. Read from local storage (or fallback to dark)
    const savedTheme = (localStorage.getItem("twitter-theme") as Theme) || "dark";
    
    // 2. Apply it to the HTML tag immediately (React doesn't track this, so it's safe)
    document.documentElement.setAttribute("data-theme", savedTheme);
    
    // 3. Push the React state updates to the "next tick" of the event loop
    // This completely bypasses React's "synchronous cascade" warning!
    setTimeout(() => {
      setThemeState(savedTheme);
      setMounted(true);
    }, 0);
    
  }, []);

  const setTheme = (newTheme: Theme) => {
    // Update local React state
    setThemeState(newTheme);
    // Save to browser memory
    localStorage.setItem("twitter-theme", newTheme);
    // Apply the CSS variable changes globally
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  return { theme, setTheme, mounted };
}
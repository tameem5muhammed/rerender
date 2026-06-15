"use client";

import { useTheme } from "../../hooks/useTheme";

export default function ThemeSelector() {
  const { theme, setTheme, mounted } = useTheme();

  if (!mounted) {
    return <div className="p-4 rounded-xl min-h-12.5 opacity-0" />; 
  }

  return (
    <div className="flex space-x-4 p-4 bg-twitter-bg border border-twitter-border rounded-xl">
      
      {/* 1. Default (Light) Preview */}
      <button
        onClick={() => setTheme("light")}
        // Added `bg-white text-black` so it always looks like light mode
        className={`px-4 py-2 rounded-full font-bold bg-white text-black transition-colors ${
          theme === "light" 
            ? "border-2 border-[#1D9BF0]" 
            : "border border-gray-300 hover:bg-gray-100" // Lighter border for light button
        }`}
      >
        Default
      </button>

      {/* 2. Dim Preview */}
      <button
        onClick={() => setTheme("dim")}
        className={`px-4 py-2 rounded-full font-bold bg-[#15202b] text-white transition-colors ${
          theme === "dim" 
            ? "border-2 border-[#1D9BF0]" 
            : "border border-gray-500 hover:bg-[#1c2733]"
        }`}
      >
        Dim
      </button>

      {/* 3. Lights Out (Dark) Preview */}
      <button
        onClick={() => setTheme("dark")}
        className={`px-4 py-2 rounded-full font-bold bg-black text-white transition-colors ${
          theme === "dark" 
            ? "border-2 border-[#1D9BF0]" 
            : "border border-gray-500 hover:bg-[#16181c]"
        }`}
      >
        Lights Out
      </button>

    </div>
  );
}
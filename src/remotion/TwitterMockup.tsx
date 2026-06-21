import { AbsoluteFill } from "remotion";
import React from "react";
import TwitterPost from "../components/Twitter/TwitterPost";
import { TwitterPostProps, PostDisplayOptions } from "../types/TwitterPost";
import "../app/globals.css"; 

// We remove the strict type cast so we can easily read the hex strings back out
const THEME_VARIABLES = {
  light: { "--color-twitter-bg": "#ffffff", "--color-twitter-text": "#0f1419", "--color-twitter-border": "#eff3f4", "--color-twitter-muted": "#536471", "--color-twitter-hover": "#f7f9f9" },
  dim: { "--color-twitter-bg": "#15202b", "--color-twitter-text": "#ffffff", "--color-twitter-border": "#38444d", "--color-twitter-muted": "#8b98a5", "--color-twitter-hover": "#1e2b38" },
  dark: { "--color-twitter-bg": "#000000", "--color-twitter-text": "#e7e9ea", "--color-twitter-border": "#2f3336", "--color-twitter-muted": "#71767b", "--color-twitter-hover": "#080808" },
};

export type TwitterMockupProps = {
  post: TwitterPostProps;
  options: PostDisplayOptions;
  theme: "light" | "dim" | "dark";
};

export const TwitterMockup: React.FC<TwitterMockupProps> = ({ post, options, theme }) => {
  // Grab the specific theme object based on the user's selection
  const currentThemeVars = THEME_VARIABLES[theme];

  return (
    <AbsoluteFill 
      style={{ 
        ...currentThemeVars, 
        // Force the background to the exact hex code instead of relying on var()
        backgroundColor: currentThemeVars["--color-twitter-bg"] 
      } as React.CSSProperties}
    >
      <div className="w-full h-full bg-twitter-bg text-twitter-text flex flex-col">
        <TwitterPost post={post} options={options} isRemotion={true} />
      </div>
    </AbsoluteFill>
  );
};
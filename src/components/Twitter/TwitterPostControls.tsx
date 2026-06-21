"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toPng } from "html-to-image";
import { Player } from "@remotion/player";
import { getVideoMetadata } from "@remotion/media-utils";
import AspectRatioFrame from "./TwitterPostDimensions";
import TwitterPost from "./TwitterPost";
import { PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";
import { ArrowDownTrayIcon, ArrowPathIcon, FilmIcon } from "@heroicons/react/24/outline";
import { TwitterMockup } from "../../remotion/TwitterMockup";

const BASE_WIDTH = 576;
const ASPECT_RATIOS: Record<string, { w: number; h: number }> = {
  "1:1": { w: BASE_WIDTH, h: BASE_WIDTH },
  "9:16": { w: BASE_WIDTH, h: BASE_WIDTH * (16 / 9) },
  "4:5": { w: BASE_WIDTH, h: BASE_WIDTH * (5 / 4) },
  "3:4": { w: BASE_WIDTH, h: BASE_WIDTH * (4 / 3) },
};

export default function TwitterPostControls() {
  const [ratio, setRatio] = useState("1:1");
  const [theme, setTheme] = useState<"light" | "dim" | "dark">("dim"); // Defaulting to Dim
  const [displayOptions, setDisplayOptions] = useState<PostDisplayOptions>({
    showProfilePhoto: true,
    showFollowButton: true,
    showMetadata: true,
    showViews: true, 
    showFooter: true,
  });

  const frameRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [durationInFrames, setDurationInFrames] = useState(150);

  const gridTestPost: TwitterPostProps = {
    id: "3",
    name: "Grid Tester",
    username: "testuser",
    avatarUrl: "/test4.jpeg",
    content: "Testing aspect ratios and display toggles in one place!",
    mediaType: "video" as const,
    mediaUrl: "/meme2.mp4",
    // mediaUrls: ["/test2.jpeg"], 
    timestamp: "10:00 am",
    date: "15 Jun 26",
    views: "500",
    replies: 2,
    retweets: 5,
    likes: "12",
    bookmarks: 1,
    isVerified: true
  };

  // Sync the single source of truth to the DOM
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("twitter-theme", theme);
  }, [theme]);

  // Bulletproof Video Duration Calculation
  useEffect(() => {
    if (gridTestPost.mediaType === "video" && gridTestPost.mediaUrl) {
      const fullUrl = new URL(gridTestPost.mediaUrl, window.location.origin).href;
      getVideoMetadata(fullUrl)
        .then((meta) => {
          setDurationInFrames(Math.ceil(meta.durationInSeconds * 30) + 10);
        })
        .catch((e) => console.error("Could not load video metadata", e));
    }
  }, [gridTestPost.mediaUrl, gridTestPost.mediaType]);

  const startProgress = (message: string) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportStatus(message);
    return setInterval(() => {
      setExportProgress((prev) => (prev >= 90 ? 90 : prev + Math.random() * 5));
    }, 500);
  };

  const finishProgress = (interval: NodeJS.Timeout) => {
    clearInterval(interval);
    setExportProgress(100);
    setExportStatus("Complete! Downloading...");
    setTimeout(() => {
      setIsExporting(false);
      setExportStatus("");
      setExportProgress(0);
    }, 2500);
  };

  const handleImageDownload = useCallback(async () => {
    if (frameRef.current === null || isExporting) return;
    const progressInterval = startProgress("Generating High-Res Image...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const dataUrl = await toPng(frameRef.current, { cacheBust: true, pixelRatio: 3 });
      const link = document.createElement("a");
      link.download = `twitter-mockup-${ratio.replace(":", "x")}.png`;
      link.href = dataUrl;
      link.click();
      finishProgress(progressInterval);
    } catch (err) {
      clearInterval(progressInterval);
      setIsExporting(false);
      setExportStatus("Error: Failed to export image.");
    }
  }, [ratio, isExporting]);

  const handleVideoExport = async () => {
    if (isExporting) return;
    const progressInterval = startProgress("Rendering MP4 Background Process...");

    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post: gridTestPost,
          options: displayOptions,
          theme, // This now accurately reflects the UI!
          width: ASPECT_RATIOS[ratio].w,
          height: ASPECT_RATIOS[ratio].h,
          durationInFrames,
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        const downloadUrl = data.outPath.replace(/^public\//, "/");
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `twitter-video-${ratio.replace(":", "x")}.mp4`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        finishProgress(progressInterval);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      setIsExporting(false);
      setExportStatus(`Error: ${err.message}`);
    }
  };

  const toggleOption = (key: keyof PostDisplayOptions) => {
    setDisplayOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col gap-8 p-10 bg-twitter-bg min-h-screen">
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl mx-auto">
        
        {/* --- CONTROL PANEL (LEFT SIDE) --- */}
        <div className="w-full lg:w-96 flex-shrink-0 bg-twitter-bg border border-twitter-border rounded-2xl p-5 shadow-sm relative">
          
          <div className="flex flex-col gap-3 mb-6">
            <button 
              onClick={handleImageDownload}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full font-bold text-[14px] shadow-sm transition-all duration-200 bg-[#1D9BF0] hover:bg-[#1A8CD8] active:scale-95 text-white disabled:opacity-50"
            >
              <ArrowDownTrayIcon className="w-4 h-4 stroke-2" /><span>Export PNG</span>
            </button>

            <button 
              onClick={handleVideoExport}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full font-bold text-[14px] shadow-sm transition-all duration-200 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white disabled:opacity-50"
            >
              <FilmIcon className="w-4 h-4 stroke-2" /><span>Export MP4</span>
            </button>

            {exportStatus && (
              <div className="flex flex-col gap-2 bg-twitter-bg p-4 rounded-lg border border-twitter-border mt-2">
                <div className="flex justify-between text-xs text-twitter-text font-medium">
                  <span className="truncate pr-2">{exportStatus}</span>
                  <span>{Math.round(exportProgress)}%</span>
                </div>
                <div className="w-full bg-twitter-border rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#1D9BF0] h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${exportProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* CORRECTED THEME SELECTOR */}
          <div className="mt-4">
            <label className="text-twitter-text font-bold block mb-2">Theme</label>
            <div className="flex space-x-4 p-4 bg-twitter-bg border border-twitter-border rounded-xl">
              <button
                onClick={() => setTheme("light")}
                className={`px-4 py-2 rounded-full font-bold bg-white text-black transition-colors ${
                  theme === "light" ? "border-2 border-[#1D9BF0]" : "border border-gray-300 hover:bg-gray-100"
                }`}
              >
                Default
              </button>
              <button
                onClick={() => setTheme("dim")}
                className={`px-4 py-2 rounded-full font-bold bg-[#15202b] text-white transition-colors ${
                  theme === "dim" ? "border-2 border-[#1D9BF0]" : "border border-gray-500 hover:bg-[#1c2733]"
                }`}
              >
                Dim
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`px-4 py-2 rounded-full font-bold bg-black text-white transition-colors ${
                  theme === "dark" ? "border-2 border-[#1D9BF0]" : "border border-gray-500 hover:bg-[#16181c]"
                }`}
              >
                Lights Out
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-twitter-text font-bold block mb-2">Aspect Ratio</label>
            <select 
              onChange={(e) => setRatio(e.target.value)} 
              className="w-full p-2 bg-twitter-bg border border-twitter-border rounded-md text-twitter-text"
            >
              {["1:1", "9:16", "4:5", "3:4"].map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label className="text-twitter-text font-bold block mb-2">Display Settings</label>
            <div className="grid grid-cols-1 gap-3">
              {(['showProfilePhoto', 'showFollowButton', 'showMetadata', 'showViews', 'showFooter'] as const).map((key) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer text-twitter-text hover:opacity-80 transition-opacity">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 accent-[#1D9BF0] cursor-pointer"
                    checked={displayOptions[key]} 
                    onChange={() => toggleOption(key)} 
                  />
                  <span className="text-[15px] font-medium capitalize">
                    {key.replace('show', '') === 'Views' ? 'View Count' : key.replace('show', '')}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* --- LIVE DOM PREVIEW (RIGHT SIDE) --- */}
        <div className="flex-1 flex flex-col gap-4 items-center">
          <div ref={frameRef} className="w-full max-w-xl overflow-hidden shadow-2xl">
            <AspectRatioFrame ratio={ratio}>
              <TwitterPost post={gridTestPost} options={displayOptions} />
            </AspectRatioFrame>
          </div>
          
          <div className="hidden">
             <Player
              component={TwitterMockup}
              inputProps={{ post: gridTestPost, options: displayOptions, theme }}
              durationInFrames={Math.max(1, durationInFrames)}
              fps={30}
              compositionWidth={ASPECT_RATIOS[ratio].w}
              compositionHeight={ASPECT_RATIOS[ratio].h}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
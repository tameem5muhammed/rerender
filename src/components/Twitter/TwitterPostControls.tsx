"use client";

import { useState, useRef, useCallback } from "react";
import { toPng } from "html-to-image";
import AspectRatioFrame from "./TwitterPostDimensions";
import TwitterPost from "./TwitterPost";
import { PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";
import ThemeSelector from "./TwitterThemeSelector";
import { ArrowDownTrayIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

export default function TwitterPostControls() {
  const [ratio, setRatio] = useState("1:1");
  const [displayOptions, setDisplayOptions] = useState<PostDisplayOptions>({
    showProfilePhoto: true,
    showFollowButton: true,
    showMetadata: true,
    showViews: true, 
    showFooter: true,
  });

  const frameRef = useRef<HTMLDivElement>(null);
  
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = useCallback(async () => {
    if (frameRef.current === null || isExporting) return;

    setIsExporting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 150));
      const dataUrl = await toPng(frameRef.current, { cacheBust: true, pixelRatio: 3 });
      const link = document.createElement("a");
      link.download = `twitter-mockup-${ratio.replace(":", "x")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Oops, something went wrong!", err);
      alert("Failed to export image. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }, [ratio, isExporting]);

  const toggleOption = (key: keyof PostDisplayOptions) => {
    setDisplayOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const gridTestPost: TwitterPostProps = {
    id: "3",
    name: "Grid Tester",
    username: "testuser",
    avatarUrl: "/test4.jpeg",
    content: "Testing aspect ratios and display toggles in one place!",
    mediaType: "video" as const,
    mediaUrl: "/meme2.mp4",
    timestamp: "10:00 am",
    date: "15 Jun 26",
    views: "500",
    replies: 2,
    retweets: 5,
    likes: "12",
    bookmarks: 1,
    isVerified: true
  };

  return (
    <div className="flex flex-col gap-8 p-10 bg-twitter-bg min-h-screen">
      
      {/* SIDE BY SIDE LAYOUT - Control Panel on left, Preview on right */}
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl mx-auto">
        
        {/* --- CONTROL PANEL (LEFT SIDE) --- */}
        <div className="w-full lg:w-96 flex-shrink-0 bg-twitter-bg border border-twitter-border rounded-2xl p-5 shadow-sm relative">
          
          {/* Export Button */}
          <button 
            onClick={handleDownload}
            disabled={isExporting}
            className={`w-full mb-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-full font-bold text-[14px] shadow-sm transition-all duration-200 ${
              isExporting 
                ? "bg-[#1D9BF0]/70 text-white cursor-not-allowed" 
                : "bg-[#1D9BF0] hover:bg-[#1A8CD8] hover:shadow-md active:scale-95 text-white"
            }`}
          >
            {isExporting ? (
              <>
                <ArrowPathIcon className="w-4 h-4 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <ArrowDownTrayIcon className="w-4 h-4 stroke-2" />
                <span>Export PNG</span>
              </>
            )}
          </button>

          <ThemeSelector />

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

        {/* --- LIVE PREVIEW (RIGHT SIDE) --- */}
        <div className="flex-1 flex justify-center">
          <div ref={frameRef} className="w-full max-w-xl overflow-hidden shadow-2xl">
            <AspectRatioFrame ratio={ratio}>
              <TwitterPost post={gridTestPost} options={displayOptions} />
            </AspectRatioFrame>
          </div>
        </div>

      </div>
    </div>
  );
}
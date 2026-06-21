"use client";
import { useState } from "react";
import TwitterPostControls from "./TwitterPostControls";
import DataUploadForm from "./DataUploadForm"; // You will create this

export default function TwitterControlsWrapper() {
  const [activeTab, setActiveTab] = useState<"controls" | "upload">("upload");

  return (
    <div className="w-full lg:w-96 flex flex-col bg-twitter-bg border-r border-twitter-border h-screen">
      <div className="flex border-b border-twitter-border">
        <button onClick={() => setActiveTab("upload")} className={`flex-1 p-4 font-bold ${activeTab === 'upload' ? 'border-b-2 border-[#1D9BF0]' : ''}`}>Media & Data</button>
        <button onClick={() => setActiveTab("controls")} className={`flex-1 p-4 font-bold ${activeTab === 'controls' ? 'border-b-2 border-[#1D9BF0]' : ''}`}>Settings</button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "upload" ? <DataUploadForm /> : <TwitterPostControls />}
      </div>
    </div>
  );
}
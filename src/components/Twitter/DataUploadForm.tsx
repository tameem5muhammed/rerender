"use client";
import { useState } from "react";

export default function DataUploadForm() {
  const [files, setFiles] = useState<string[]>([]);
  const [text, setText] = useState("");

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(f => URL.createObjectURL(f));
      setFiles(prev => [...prev, ...newFiles].slice(0, 4));
    }
  };

  return (
    <div className="space-y-4">
      <textarea 
        className="w-full p-2 bg-twitter-bg border border-twitter-border rounded-xl"
        placeholder="What's happening?"
        onChange={(e) => setText(e.target.value)}
      />
      <input type="file" multiple onChange={handleUpload} accept="image/*,video/*" />
      <div className="grid grid-cols-2 gap-2">
        {files.map((f, i) => <img key={i} src={f} className="w-full h-20 object-cover rounded" />)}
      </div>
    </div>
  );
}
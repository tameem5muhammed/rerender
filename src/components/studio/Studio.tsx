"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { toPng } from "html-to-image";
import { getVideoMetadata } from "@remotion/media-utils";
import { ArrowDownTrayIcon, FilmIcon } from "@heroicons/react/24/outline";
import AspectRatioFrame from "@/components/Twitter/TwitterPostDimensions";
import TwitterPost from "@/components/Twitter/TwitterPost";
import { BrowserMedia } from "@/components/Twitter/BrowserMedia";
import { ASPECT_RATIOS, FPS, MAX_DURATION_SECONDS, type AspectRatio } from "@/lib/aspect";
import { DEFAULT_OPTIONS, DEFAULT_POST, exportFilename, quoteAsPost, toggleEngagement } from "@/lib/post";
import {
  THEME_LABELS,
  THEME_NAMES,
  THEMES,
  getServerThemeSnapshot,
  getThemeSnapshot,
  setStoredTheme,
  subscribeTheme,
} from "@/lib/theme";
import type { EngagementAction, PostDisplayOptions, QuotedPost, TwitterPostProps } from "@/types/TwitterPost";

const MAX_IMAGES = 4;

const fieldClass =
  "w-full rounded-xl border border-twitter-border bg-twitter-bg px-3 py-2 text-[15px] text-twitter-text outline-none focus:border-[#1D9BF0]";

const TOGGLES: { key: keyof PostDisplayOptions; label: string }[] = [
  { key: "showProfilePhoto", label: "Profile photo" },
  { key: "showFollowButton", label: "Follow button" },
  { key: "showMetadata", label: "Time and date" },
  { key: "showViews", label: "View count" },
  { key: "showFooter", label: "Actions" },
];

type UploadResult = { url: string; kind: "image" | "video" };

async function uploadFile(file: File): Promise<UploadResult> {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/media", { method: "POST", body });
  const data = (await response.json().catch(() => ({}))) as { error?: string; url?: string; kind?: string };
  if (!response.ok || !data.url || (data.kind !== "image" && data.kind !== "video")) {
    throw new Error(data.error ?? "Upload failed.");
  }
  return { url: data.url, kind: data.kind };
}

function quotePreview(quote: QuotedPost | undefined) {
  if (!quote) return undefined;
  if (quote.previewUrl) {
    return (
      <div className="overflow-hidden rounded-2xl">
        <img src={quote.previewUrl} alt="" className="max-h-72 w-full object-cover" />
      </div>
    );
  }
  if (quote.mediaType === "image" || quote.mediaUrl) {
    return <BrowserMedia post={quoteAsPost(quote)} layout="card" />;
  }
  return undefined;
}

function download(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[13px] font-semibold text-twitter-muted">{label}</span>
      {children}
    </label>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-twitter-border pt-5">
      <h2 className="text-[13px] font-bold text-twitter-muted">{title}</h2>
      {children}
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2.5 text-[14px]">
      <input type="checkbox" className="h-4 w-4 accent-[#1D9BF0]" checked={checked} onChange={onChange} />
      {label}
    </label>
  );
}

export function Studio() {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [post, setPost] = useState<TwitterPostProps>(DEFAULT_POST);
  const [options, setOptions] = useState<PostDisplayOptions>(DEFAULT_OPTIONS);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [ratio, setRatio] = useState<AspectRatio>("1:1");
  const [stillSeconds, setStillSeconds] = useState(5);
  const [videoFrames, setVideoFrames] = useState(FPS * 5);
  const [busy, setBusy] = useState<string | null>(null);
  const [exportState, setExportState] = useState<{ label: string; progress: number | null } | null>(null);
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const working = Boolean(busy || exportState);

  useEffect(() => {
    if (post.mediaType !== "video" || !post.mediaUrl) return;
    let cancelled = false;
    const url = new URL(post.mediaUrl, window.location.origin).href;
    getVideoMetadata(url)
      .then((meta) => {
        if (cancelled) return;
        const frames = Math.min(
          FPS * MAX_DURATION_SECONDS,
          Math.max(1, Math.ceil(meta.durationInSeconds * FPS)),
        );
        setVideoFrames(frames);
      })
      .catch(() => {
        if (cancelled) return;
        setVideoFrames(FPS * 5);
        setError("Couldn't read the video length. Export will use 5 seconds.");
      });
    return () => {
      cancelled = true;
    };
  }, [post.mediaType, post.mediaUrl]);

  const update = (patch: Partial<TwitterPostProps>) => {
    setPost((current) => ({ ...current, ...patch }));
  };

  const toggleFollow = () => {
    setPost((current) => ({ ...current, isFollowing: !current.isFollowing }));
  };

  const toggleAction = (action: EngagementAction) => {
    setPost((current) => toggleEngagement(current, action));
  };

  const loadPost = async () => {
    if (working || link.trim() === "") return;
    setBusy("Loading post…");
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/tweet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: link }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        notice?: string;
        post?: TwitterPostProps;
      };
      if (!response.ok || !data.post) throw new Error(data.error ?? "Couldn't load that post.");
      setPost(data.post);
      setNotice(data.notice ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load that post.");
    } finally {
      setBusy(null);
    }
  };

  const exportPng = useCallback(async () => {
    const node = frameRef.current;
    if (!node || working) return;
    setError(null);
    setExportState({ label: "Saving image…", progress: null });
    try {
      const { w, h } = ASPECT_RATIOS[ratio];
      const width = node.offsetWidth;
      const height = Math.round((width * h) / w);
      const pixelRatio = 2;
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio,
        width,
        height,
        backgroundColor: getComputedStyle(node).backgroundColor,
      });
      download(dataUrl, exportFilename(post, ratio, "png"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the image.");
    } finally {
      setExportState(null);
    }
  }, [post, ratio, working]);

  const exportMp4 = async () => {
    if (working) return;
    setError(null);
    setExportState({ label: "Rendering video…", progress: 0 });
    const durationInFrames =
      post.mediaType === "video" ? videoFrames : Math.max(1, Math.round(stillSeconds * FPS));

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post,
          options,
          theme,
          width: ASPECT_RATIOS[ratio].w,
          height: ASPECT_RATIOS[ratio].h,
          durationInFrames,
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("ndjson")) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Export failed.");
      }
      if (!response.body) throw new Error("Export failed.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let downloadUrl = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as {
            type?: string;
            progress?: number;
            url?: string;
            message?: string;
          };
          if (event.type === "progress" && typeof event.progress === "number") {
            setExportState({ label: "Rendering video…", progress: Math.round(event.progress * 100) });
          } else if (event.type === "done" && event.url) {
            downloadUrl = event.url;
          } else if (event.type === "error") {
            throw new Error(event.message || "Video render failed.");
          }
        }
      }

      if (!downloadUrl) throw new Error("The video render finished without a file.");
      download(downloadUrl, exportFilename(post, ratio, "mp4"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video render failed.");
    } finally {
      setExportState(null);
    }
  };

  const addImages = async (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((file) => file.type.startsWith("image/"));
    const existing = post.mediaType === "image" ? (post.mediaUrls ?? []) : [];
    const room = MAX_IMAGES - existing.length;
    if (imageInputRef.current) imageInputRef.current.value = "";
    if (!files.length || room <= 0) {
      setError(room <= 0 ? "A post can show up to 4 images." : "Choose an image file.");
      return;
    }

    setBusy("Uploading images…");
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, room)) {
        const result = await uploadFile(file);
        if (result.kind !== "image") throw new Error("That file is not an image.");
        uploaded.push(result.url);
      }
      setPost((current) => {
        const base = current.mediaType === "image" ? (current.mediaUrls ?? []) : [];
        return {
          ...current,
          mediaType: "image",
          mediaUrl: undefined,
          mediaUrls: [...base, ...uploaded].slice(0, MAX_IMAGES),
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const addVideo = async (list: FileList | null) => {
    const file = list?.[0];
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (!file) return;
    setBusy("Uploading video…");
    setError(null);
    try {
      const result = await uploadFile(file);
      if (result.kind !== "video") throw new Error("That file is not a video.");
      update({ mediaType: "video", mediaUrl: result.url, mediaUrls: undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const addAvatar = async (list: FileList | null) => {
    const file = list?.[0];
    if (avatarInputRef.current) avatarInputRef.current.value = "";
    if (!file) return;
    setBusy("Uploading photo…");
    setError(null);
    try {
      const result = await uploadFile(file);
      if (result.kind !== "image") throw new Error("Profile photos need to be images.");
      update({ avatarUrl: result.url });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const removeImage = (index: number) => {
    setPost((current) => {
      const next = (current.mediaUrls ?? []).filter((_, imageIndex) => imageIndex !== index);
      return {
        ...current,
        mediaType: next.length ? "image" : null,
        mediaUrls: next.length ? next : undefined,
      };
    });
  };

  const clear = () => {
    setPost(DEFAULT_POST);
    setOptions(DEFAULT_OPTIONS);
    setVideoFrames(FPS * 5);
    setLink("");
    setNotice(null);
    setError(null);
  };

  const reset = () => {
    clear();
    setRatio("1:1");
    setStillSeconds(5);
  };

  const size = ASPECT_RATIOS[ratio];

  return (
    <div className="flex min-h-screen flex-col bg-twitter-bg text-twitter-text min-[900px]:h-screen min-[900px]:overflow-hidden">
      <header className="shrink-0 border-b border-twitter-border px-4 py-3 min-[900px]:px-6">
        <h1 className="text-lg font-bold leading-none">Rerender</h1>
        <p className="mt-1 text-[13px] text-twitter-muted">Paste a post link or compose one, then export a PNG or MP4.</p>
      </header>

      <div className="flex flex-1 flex-col min-[900px]:min-h-0 min-[900px]:flex-row">
        <aside className="order-2 flex w-full flex-col border-twitter-border min-[900px]:order-1 min-[900px]:w-[23.5rem] min-[900px]:shrink-0 min-[900px]:border-r min-[900px]:overflow-hidden">
          <div className="flex flex-col gap-5 px-4 py-4 min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:overflow-y-auto min-[900px]:px-5 min-[900px]:py-5">
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (working || link.trim() === "") return;
                void loadPost();
              }}
            >
              <h2 className="text-[13px] font-bold text-twitter-muted">Post link</h2>
              <input
                className={fieldClass}
                value={link}
                placeholder="https://x.com/name/status/…"
                inputMode="url"
                onChange={(event) => setLink(event.target.value)}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  aria-disabled={working || link.trim() === ""}
                  className={`min-w-0 flex-1 rounded-full bg-twitter-text px-4 py-2.5 text-[14px] font-bold text-twitter-bg ${
                    working || link.trim() === "" ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  Load post
                </button>
                <button
                  type="button"
                  onClick={clear}
                  disabled={working}
                  className="rounded-full px-4 py-2.5 text-[14px] font-bold text-twitter-muted hover:bg-twitter-hover hover:text-twitter-text disabled:opacity-50"
                >
                  Clear
                </button>
              </div>
              {notice && <p className="text-sm text-twitter-muted">{notice}</p>}
            </form>

            <Section title="Canvas">
              <div className="grid grid-cols-3 gap-2">
                {THEME_NAMES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setStoredTheme(name)}
                    className={`rounded-full border-2 px-2 py-2 text-[13px] font-bold ${
                      theme === name ? "border-[#1D9BF0]" : "border-twitter-border"
                    }`}
                    style={{ backgroundColor: THEMES[name].bg, color: THEMES[name].text }}
                  >
                    {THEME_LABELS[name]}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-full border border-twitter-border p-1">
                {(Object.keys(ASPECT_RATIOS) as AspectRatio[]).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRatio(value)}
                    className={`rounded-full py-1.5 text-[13px] font-bold ${
                      ratio === value ? "bg-[#1D9BF0] text-white" : "text-twitter-muted hover:bg-twitter-hover hover:text-twitter-text"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              {post.mediaType === "video" ? (
                <p className="text-sm text-twitter-muted">
                  Length follows the video ({(videoFrames / FPS).toFixed(1)}s).
                </p>
              ) : (
                <Field label="Length (seconds)">
                  <input
                    className={fieldClass}
                    type="number"
                    min={1}
                    max={MAX_DURATION_SECONDS}
                    value={stillSeconds}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (Number.isFinite(next)) {
                        setStillSeconds(Math.min(MAX_DURATION_SECONDS, Math.max(1, Math.round(next))));
                      }
                    }}
                  />
                </Field>
              )}
            </Section>

            <Section title="Post">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name">
                  <input
                    className={fieldClass}
                    value={post.name}
                    maxLength={50}
                    onChange={(event) => update({ name: event.target.value })}
                  />
                </Field>
                <Field label="Username">
                  <input
                    className={fieldClass}
                    value={post.username}
                    maxLength={15}
                    onChange={(event) => update({ username: event.target.value.replace(/[^\w]/g, "").slice(0, 15) })}
                  />
                </Field>
              </div>
              <Field label="Text">
                <textarea
                  className={`${fieldClass} min-h-24 resize-y`}
                  value={post.content}
                  maxLength={2000}
                  onChange={(event) => update({ content: event.target.value })}
                />
              </Field>
              {post.quote && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-twitter-border px-3 py-2">
                  <p className="min-w-0 truncate text-sm">
                    <span className="font-bold">Quote</span>{" "}
                    <span className="text-twitter-muted">@{post.quote.username}</span>
                  </p>
                  <button
                    type="button"
                    className="shrink-0 text-sm font-bold text-[#1D9BF0]"
                    onClick={() => update({ quote: undefined })}
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Time">
                  <input
                    className={fieldClass}
                    value={post.timestamp ?? ""}
                    maxLength={32}
                    onChange={(event) => update({ timestamp: event.target.value })}
                  />
                </Field>
                <Field label="Date">
                  <input
                    className={fieldClass}
                    value={post.date ?? ""}
                    maxLength={32}
                    onChange={(event) => update({ date: event.target.value })}
                  />
                </Field>
                <Field label="Views">
                  <input
                    className={fieldClass}
                    value={post.views ?? ""}
                    maxLength={16}
                    onChange={(event) => update({ views: event.target.value })}
                  />
                </Field>
                <Field label="Replies">
                  <input
                    className={fieldClass}
                    value={post.replies ?? ""}
                    maxLength={16}
                    onChange={(event) => update({ replies: event.target.value })}
                  />
                </Field>
                <Field label="Reposts">
                  <input
                    className={fieldClass}
                    value={post.retweets ?? ""}
                    maxLength={16}
                    onChange={(event) => update({ retweets: event.target.value })}
                  />
                </Field>
                <Field label="Likes">
                  <input
                    className={fieldClass}
                    value={post.likes ?? ""}
                    maxLength={16}
                    onChange={(event) => update({ likes: event.target.value })}
                  />
                </Field>
                <Field label="Bookmarks">
                  <input
                    className={fieldClass}
                    value={post.bookmarks ?? ""}
                    maxLength={16}
                    onChange={(event) => update({ bookmarks: event.target.value })}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Check label="Verified" checked={Boolean(post.isVerified)} onChange={() => update({ isVerified: !post.isVerified })} />
                <Check
                  label="Show as following"
                  checked={Boolean(post.isFollowing)}
                  onChange={() => update({ isFollowing: !post.isFollowing })}
                />
              </div>
            </Section>

            <Section title="Media">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={working}
                  onClick={() => avatarInputRef.current?.click()}
                  className="rounded-full border border-twitter-border px-2 py-1.5 text-[13px] font-bold disabled:opacity-50"
                >
                  Photo
                </button>
                <button
                  type="button"
                  disabled={working}
                  onClick={() => imageInputRef.current?.click()}
                  className="rounded-full border border-twitter-border px-2 py-1.5 text-[13px] font-bold disabled:opacity-50"
                >
                  Images
                </button>
                <button
                  type="button"
                  disabled={working}
                  onClick={() => videoInputRef.current?.click()}
                  className="rounded-full border border-twitter-border px-2 py-1.5 text-[13px] font-bold disabled:opacity-50"
                >
                  Video
                </button>
              </div>
              <input
                ref={avatarInputRef}
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => addAvatar(event.target.files)}
              />
              <input
                ref={imageInputRef}
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={(event) => addImages(event.target.files)}
              />
              <input
                ref={videoInputRef}
                hidden
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(event) => addVideo(event.target.files)}
              />

              {post.avatarUrl && (
                <div className="flex items-center gap-3">
                  <img src={post.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <button type="button" className="text-sm font-bold text-[#1D9BF0]" onClick={() => update({ avatarUrl: undefined })}>
                    Remove photo
                  </button>
                </div>
              )}

              {post.mediaType === "image" && post.mediaUrls && post.mediaUrls.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.mediaUrls.map((url, index) => (
                    <div key={`${url}-${index}`} className="relative">
                      <img src={url} alt="" className="h-16 w-16 rounded-lg object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs text-white"
                        onClick={() => removeImage(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {post.mediaType === "video" && post.mediaUrl && (
                <div className="flex items-center gap-3">
                  <video src={post.mediaUrl} muted className="h-16 w-24 rounded-lg bg-black object-cover" />
                  <button
                    type="button"
                    className="text-sm font-bold text-[#1D9BF0]"
                    onClick={() => update({ mediaType: null, mediaUrl: undefined })}
                  >
                    Remove video
                  </button>
                </div>
              )}
            </Section>

            <Section title="Display">
              <div className="grid grid-cols-2 gap-2">
                {TOGGLES.map((toggle) => (
                  <Check
                    key={toggle.key}
                    label={toggle.label}
                    checked={options[toggle.key]}
                    onChange={() => setOptions((current) => ({ ...current, [toggle.key]: !current[toggle.key] }))}
                  />
                ))}
              </div>
            </Section>

            <button type="button" onClick={reset} className="self-start text-sm font-bold text-twitter-muted hover:text-twitter-text">
              Reset sample post
            </button>
          </div>

          <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-t border-twitter-border bg-twitter-bg px-4 py-3 min-[900px]:static min-[900px]:px-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={exportPng}
                disabled={working}
                className="flex items-center justify-center gap-2 rounded-full bg-[#1D9BF0] px-3 py-2.5 text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:bg-[#1A8CD8] disabled:opacity-50"
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                Export PNG
              </button>
              <button
                type="button"
                onClick={exportMp4}
                disabled={working}
                className="flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-3 py-2.5 text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
              >
                <FilmIcon className="h-4 w-4" />
                Export MP4
              </button>
            </div>
            {(busy || exportState) && (
              <div>
                <div className="mb-2 flex justify-between gap-3 text-xs font-medium">
                  <span>{busy ?? exportState?.label}</span>
                  {exportState?.progress != null && <span>{exportState.progress}%</span>}
                </div>
                {exportState?.progress != null && (
                  <div className="h-2 overflow-hidden rounded-full bg-twitter-border">
                    <div
                      className="h-2 rounded-full bg-[#1D9BF0] transition-[width]"
                      style={{ width: `${exportState.progress}%` }}
                    />
                  </div>
                )}
              </div>
            )}
            {error && <p className="text-sm text-[#f4212e]">{error}</p>}
          </div>
        </aside>

        <div className="order-1 flex min-h-[32rem] w-full min-w-0 flex-1 items-center justify-center bg-twitter-hover p-6 min-[900px]:order-2 min-[900px]:min-h-0 min-[900px]:p-10">
          <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <AspectRatioFrame ref={frameRef} ratio={ratio}>
              <TwitterPost
                post={post}
                options={options}
                photo={
                  post.avatarUrl ? (
                    <img src={post.avatarUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  ) : undefined
                }
                quotePhoto={
                  post.quote?.avatarUrl ? (
                    <img src={post.quote.avatarUrl} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover" />
                  ) : undefined
                }
                quoteMedia={quotePreview(post.quote)}
                onFollow={toggleFollow}
                onToggle={toggleAction}
              >
                <BrowserMedia post={post} />
              </TwitterPost>
            </AspectRatioFrame>
            <p className="text-[13px] font-medium text-twitter-muted tabular-nums">
              {ratio} · {size.w} × {size.h}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

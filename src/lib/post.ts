import type { EngagementAction, PostDisplayOptions, QuotedPost, TwitterPostProps } from "@/types/TwitterPost";

export const DEFAULT_POST: TwitterPostProps = {
  name: "Rerender",
  username: "rerender",
  content: "Design a post here, then export a still or a video.",
  mediaType: null,
  timestamp: "9:41 am",
  date: "08 Dec 26",
  views: "12.4K",
  replies: "18",
  retweets: "46",
  likes: "320",
  bookmarks: "12",
  isVerified: true,
  isFollowing: false,
};

export const DEFAULT_OPTIONS: PostDisplayOptions = {
  showProfilePhoto: true,
  showFollowButton: true,
  showMetadata: true,
  showViews: true,
  showFooter: true,
};

export function imageUrls(post: TwitterPostProps) {
  if (post.mediaUrls && post.mediaUrls.length > 0) return post.mediaUrls.slice(0, 4);
  if (post.mediaUrl) return [post.mediaUrl];
  return [];
}

export function quoteAsPost(quote: QuotedPost): TwitterPostProps {
  return {
    name: quote.name,
    username: quote.username,
    content: quote.content,
    mediaType: quote.previewUrl ? null : quote.mediaType,
    mediaUrl: quote.mediaUrl,
    mediaUrls: quote.mediaUrls,
  };
}

const COUNT_KEYS = {
  replied: "replies",
  reposted: "retweets",
  liked: "likes",
  bookmarked: "bookmarks",
} as const;

function parseCount(value: string) {
  const compact = value.trim().replace(/,/g, "").match(/^(\d+(?:\.\d+)?)([KMB])$/i);
  if (compact) {
    const scale = { K: 1_000, M: 1_000_000, B: 1_000_000_000 }[compact[2].toUpperCase()] ?? 1;
    return Math.round(Number(compact[1]) * scale);
  }
  const digits = value.trim().replace(/,/g, "");
  if (/^\d+$/.test(digits)) return Number(digits);
  return null;
}

function formatCount(value: number) {
  if (value < 1000) return String(value);
  const units = [
    { scale: 1_000_000_000, suffix: "B" },
    { scale: 1_000_000, suffix: "M" },
    { scale: 1_000, suffix: "K" },
  ];
  const unit = units.find((item) => value >= item.scale) ?? units[2];
  const scaled = value / unit.scale;
  const digits = scaled >= 10 ? 0 : 1;
  return `${scaled.toFixed(digits).replace(/\.0$/, "")}${unit.suffix}`;
}

export function stepCount(value: string | undefined, delta: number) {
  const current = value ? parseCount(value) : 0;
  if (current == null) return value;
  const next = Math.max(0, current + delta);
  return next === 0 ? undefined : formatCount(next);
}

export function toggleEngagement(post: TwitterPostProps, action: EngagementAction): TwitterPostProps {
  const active = !post[action];
  if (action === "shared") return { ...post, shared: active };
  const key = COUNT_KEYS[action];
  return { ...post, [action]: active, [key]: stepCount(post[key], active ? 1 : -1) };
}

export function hasMedia(post: TwitterPostProps) {
  if (post.mediaType === "video") return Boolean(post.mediaUrl);
  if (post.mediaType === "image") return imageUrls(post).length > 0;
  return false;
}

export function exportFilename(post: TwitterPostProps, ratio: string, extension: "png" | "mp4") {
  const username = (post.username || "post").replace(/[^\w.-]/g, "").slice(0, 15) || "post";
  const title = (post.content || "")
    .replace(/https?:\/\/\S+/g, " ")
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .join("-")
    .slice(0, 48)
    .replace(/-$/g, "");
  const shape = ratio.replace(":", "x");
  return `${[username, title, shape].filter(Boolean).join("-")}.${extension}`;
}

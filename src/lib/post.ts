import type { PostDisplayOptions, QuotedPost, TwitterPostProps } from "@/types/TwitterPost";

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

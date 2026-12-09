import type { PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";

export const DEFAULT_POST: TwitterPostProps = {
  name: "Rerender",
  username: "rerender",
  content: "Design a post here, then export a still or a video.",
  mediaType: null,
  timestamp: "9:41 AM",
  date: "Dec 8, 2026",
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

export function hasMedia(post: TwitterPostProps) {
  if (post.mediaType === "video") return Boolean(post.mediaUrl);
  if (post.mediaType === "image") return imageUrls(post).length > 0;
  return false;
}

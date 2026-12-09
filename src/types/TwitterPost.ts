export interface PostDisplayOptions {
  showProfilePhoto: boolean;
  showFollowButton: boolean;
  showMetadata: boolean;
  showViews: boolean;
  showFooter: boolean;
}

export interface QuotedPost {
  name: string;
  username: string;
  avatarUrl?: string;
  content: string;
  mediaType: "video" | "image" | null;
  mediaUrl?: string;
  mediaUrls?: string[];
  previewUrl?: string;
  time?: string;
  isVerified?: boolean;
}

export type EngagementAction = "replied" | "reposted" | "liked" | "bookmarked" | "shared";

export interface TwitterPostProps {
  name: string;
  username: string;
  avatarUrl?: string;
  content: string;
  mediaType: "video" | "image" | null;
  mediaUrl?: string;
  mediaUrls?: string[];
  timestamp?: string;
  date?: string;
  views?: string;
  replies?: string;
  retweets?: string;
  likes?: string;
  bookmarks?: string;
  isVerified?: boolean;
  isFollowing?: boolean;
  replied?: boolean;
  reposted?: boolean;
  liked?: boolean;
  bookmarked?: boolean;
  shared?: boolean;
  quote?: QuotedPost;
}

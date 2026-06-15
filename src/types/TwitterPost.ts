export interface PostDisplayOptions {
  showProfilePhoto: boolean;
  showFollowButton: boolean;
  showMetadata: boolean;
  showViews: boolean;
  showFooter: boolean;
}

export interface TwitterPostProps {
  id: string;
  name: string;
  username: string;
  avatarUrl?: string;
  content: string;
  mediaType: 'video' | 'image' | null;
  mediaUrl?: string;     
  mediaUrls?: string[];  
  posterUrl?: string; 
  timestamp?: string;
  date?: string;
  views?: string | number;
  replies?: string | number;
  retweets?: string | number;
  likes?: string | number;
  bookmarks?: string | number;
  isVerified?: boolean;
}
"use client"; 

import { useState } from "react";
import {
  ChatBubbleOvalLeftIcon,
  ArrowPathRoundedSquareIcon,
  HeartIcon as HeartOutline,
  BookmarkIcon as BookmarkOutline,
  ShareIcon,
} from "@heroicons/react/24/outline";
import {
  HeartIcon as HeartSolid,
  BookmarkIcon as BookmarkSolid,
} from "@heroicons/react/24/solid";
import { TwitterPostProps } from "../../types/TwitterPost";

// 1. Add showFooter to the Props type
type FooterProps = Pick<TwitterPostProps, "replies" | "retweets" | "likes" | "bookmarks"> & {
  showFooter: boolean;
};

export const TwitterPostFooter = ({ 
  replies, 
  retweets, 
  likes, 
  bookmarks,
  showFooter 
}: FooterProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isRetweeted, setIsRetweeted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleAction = (e: React.MouseEvent, action: () => void) => {
    e.preventDefault();
    e.stopPropagation(); 
    action();
  };

  const displayCount = (baseCount: string | number | undefined, isActive: boolean) => {
    if (!baseCount) return null;
    if (typeof baseCount === "number") return isActive ? baseCount + 1 : baseCount;
    return baseCount; 
  };

  // 2. If showFooter is false, return null so nothing renders
  if (!showFooter) return null;

  return (
    <div className="flex items-center justify-between text-twitter-muted pt-3">
      
      {/* Reply */}
      <div 
        className="flex items-center group cursor-pointer transition-colors hover:text-[#1D9BF0]"
        onClick={(e) => handleAction(e, () => console.log("Reply clicked"))}
      >
        <div className="p-2 rounded-full group-hover:bg-[#1D9BF0]/10 transition-colors -ml-2">
          <ChatBubbleOvalLeftIcon className="w-5 h-5" />
        </div>
        {replies && <span className="text-[13px] px-1">{replies}</span>}
      </div>

      {/* Repost */}
      <div 
        className={`flex items-center group cursor-pointer transition-colors ${isRetweeted ? "text-[#00BA7C]" : "hover:text-[#00BA7C]"}`}
        onClick={(e) => handleAction(e, () => setIsRetweeted(!isRetweeted))}
      >
        <div className="p-2 rounded-full group-hover:bg-[#00BA7C]/10 transition-colors">
          <ArrowPathRoundedSquareIcon className="w-5 h-5" />
        </div>
        {retweets && <span className="text-[13px] px-1">{displayCount(retweets, isRetweeted)}</span>}
      </div>

      {/* Like */}
      <div 
        className={`flex items-center group cursor-pointer transition-colors ${isLiked ? "text-[#F91880]" : "hover:text-[#F91880]"}`}
        onClick={(e) => handleAction(e, () => setIsLiked(!isLiked))}
      >
        <div className="p-2 rounded-full group-hover:bg-[#F91880]/10 transition-colors">
          {isLiked ? (
            <HeartSolid className="w-5 h-5 text-[#F91880]" />
          ) : (
            <HeartOutline className="w-5 h-5" />
          )}
        </div>
        {likes && <span className="text-[13px] px-1">{displayCount(likes, isLiked)}</span>}
      </div>

      {/* Bookmark */}
      <div 
        className={`flex items-center group cursor-pointer transition-colors ${isBookmarked ? "text-[#1D9BF0]" : "hover:text-[#1D9BF0]"}`}
        onClick={(e) => handleAction(e, () => setIsBookmarked(!isBookmarked))}
      >
        <div className="p-2 rounded-full group-hover:bg-[#1D9BF0]/10 transition-colors">
          {isBookmarked ? (
            <BookmarkSolid className="w-5 h-5 text-[#1D9BF0]" />
          ) : (
            <BookmarkOutline className="w-5 h-5" />
          )}
        </div>
        {bookmarks && <span className="text-[13px] px-1">{displayCount(bookmarks, isBookmarked)}</span>}
      </div>

      {/* Share */}
      <div 
        className="flex items-center group cursor-pointer transition-colors hover:text-[#1D9BF0]"
        onClick={(e) => handleAction(e, () => console.log("Share clicked"))}
      >
        <div className="p-2 rounded-full group-hover:bg-[#1D9BF0]/10 transition-colors">
          <ShareIcon className="w-5 h-5" />
        </div>
      </div>

    </div>
  );
};
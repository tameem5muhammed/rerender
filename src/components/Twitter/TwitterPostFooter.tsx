import type { ReactNode } from "react";
import {
  ArrowPathRoundedSquareIcon,
  BookmarkIcon,
  ChatBubbleOvalLeftIcon,
  HeartIcon,
  ShareIcon,
} from "@heroicons/react/24/outline";
import type { TwitterPostProps } from "@/types/TwitterPost";

function Action({
  icon,
  count,
  className = "",
}: {
  icon: ReactNode;
  count?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center text-twitter-muted ${className}`}>
      <div className="p-2">{icon}</div>
      {count ? <span className="px-1 text-[13px]">{count}</span> : null}
    </div>
  );
}

export function TwitterPostFooter({
  replies,
  retweets,
  likes,
  bookmarks,
}: Pick<TwitterPostProps, "replies" | "retweets" | "likes" | "bookmarks">) {
  return (
    <div className="flex items-center justify-between pt-1 text-twitter-muted">
      <Action className="-ml-2" icon={<ChatBubbleOvalLeftIcon className="h-5 w-5" />} count={replies} />
      <Action icon={<ArrowPathRoundedSquareIcon className="h-5 w-5" />} count={retweets} />
      <Action icon={<HeartIcon className="h-5 w-5" />} count={likes} />
      <Action icon={<BookmarkIcon className="h-5 w-5" />} count={bookmarks} />
      <Action icon={<ShareIcon className="h-5 w-5" />} />
    </div>
  );
}

import type { ReactNode } from "react";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import { TwitterPostContent } from "./TwitterPostContent";
import type { QuotedPost } from "@/types/TwitterPost";

export function QuoteCard({
  quote,
  photo,
  media,
}: {
  quote: QuotedPost;
  photo?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-twitter-border">
      <div className="flex min-w-0 items-center gap-2 px-3 pt-3">
        {photo ?? <div className="h-6 w-6 shrink-0 rounded-full bg-[#333639]" />}
        <div className="flex min-w-0 items-center gap-1 text-[15px] leading-5">
          <span className="truncate font-bold text-twitter-text">{quote.name}</span>
          {quote.isVerified && <CheckBadgeIcon className="h-3.5 w-3.5 shrink-0 text-[#1d9bf0]" />}
          <span className="truncate text-[13px] text-twitter-muted">@{quote.username}</span>
          {quote.time && (
            <span className="shrink-0 text-twitter-muted">
              <span className="text-[17px] leading-none font-black">·</span> {quote.time}
            </span>
          )}
        </div>
      </div>
      {quote.content.trim() && (
        <div className="px-3 pt-1">
          <TwitterPostContent text={quote.content} compact />
        </div>
      )}
      {media && (
        <div className="px-3 pt-2 pb-3">
          <div className="relative">
            {media}
            {quote.mediaType === "video" && (
              <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                  <path d="M4 9.5v5h3.2L12 19V5L7.2 9.5H4Zm12.3.2 1.4 1.4-1.4 1.4 1.1 1.1 1.4-1.4 1.4 1.4 1.1-1.1-1.4-1.4 1.4-1.4-1.1-1.1-1.4 1.4-1.4-1.4-1.1 1.1Z" />
                </svg>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

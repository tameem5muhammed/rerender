import type { ReactNode } from "react";
import TwitterPostHeader from "./TwitterPostHeader";
import { TwitterPostContent } from "./TwitterPostContent";
import { TwitterPostMetadata } from "./TwitterPostMetadata";
import { TwitterPostFooter } from "./TwitterPostFooter";
import { hasMedia } from "@/lib/post";
import type { EngagementAction, PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";
import { QuoteCard } from "./QuoteCard";

export default function TwitterPost({
  post,
  options,
  photo,
  quotePhoto,
  quoteMedia,
  onFollow,
  onToggle,
  children,
}: {
  post: TwitterPostProps;
  options: PostDisplayOptions;
  photo?: ReactNode;
  quotePhoto?: ReactNode;
  quoteMedia?: ReactNode;
  onFollow?: () => void;
  onToggle?: (action: EngagementAction) => void;
  children?: ReactNode;
}) {
  const showMedia = hasMedia(post);

  return (
    <article
      className="flex h-full w-full flex-col overflow-y-auto bg-twitter-bg text-twitter-text"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
    >
      <div className={`flex w-full flex-col px-5 py-4 ${showMedia ? "h-full min-h-0" : "my-auto"}`}>
        <div className="shrink-0">
          <TwitterPostHeader post={post} options={options} photo={photo} onFollow={onFollow} />
          <TwitterPostContent text={post.content} />
        </div>

        {showMedia && (
          <div className="my-2 flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
        )}

        {post.quote && (
          <div className="mt-3 shrink-0">
            <QuoteCard quote={post.quote} photo={quotePhoto} media={quoteMedia} />
          </div>
        )}

        <div className="shrink-0">
          {options.showMetadata && (
            <TwitterPostMetadata
              timestamp={post.timestamp}
              date={post.date}
              views={post.views}
              showViews={options.showViews}
              showFooter={options.showFooter}
            />
          )}
          {options.showFooter && (
            <TwitterPostFooter post={post} onToggle={onToggle} />
          )}
        </div>
      </div>
    </article>
  );
}

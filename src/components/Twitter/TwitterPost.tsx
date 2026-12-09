import type { ReactNode } from "react";
import TwitterPostHeader from "./TwitterPostHeader";
import { TwitterPostContent } from "./TwitterPostContent";
import { TwitterPostMetadata } from "./TwitterPostMetadata";
import { TwitterPostFooter } from "./TwitterPostFooter";
import { hasMedia } from "@/lib/post";
import type { PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";

export default function TwitterPost({
  post,
  options,
  photo,
  children,
}: {
  post: TwitterPostProps;
  options: PostDisplayOptions;
  photo?: ReactNode;
  children?: ReactNode;
}) {
  const showMedia = hasMedia(post);

  return (
    <article className="flex h-full w-full flex-col overflow-y-auto bg-twitter-bg text-twitter-text">
      <div className={`flex w-full flex-col p-4 ${showMedia ? "h-full min-h-0" : "my-auto"}`}>
        <div className="shrink-0">
          <TwitterPostHeader post={post} options={options} photo={photo} />
          <TwitterPostContent text={post.content} />
        </div>

        {showMedia && (
          <div className="my-2 flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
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
            <TwitterPostFooter
              replies={post.replies}
              retweets={post.retweets}
              likes={post.likes}
              bookmarks={post.bookmarks}
            />
          )}
        </div>
      </div>
    </article>
  );
}

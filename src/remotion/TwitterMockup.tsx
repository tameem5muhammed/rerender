import { AbsoluteFill } from "remotion";
import TwitterPost from "../components/Twitter/TwitterPost";
import { quoteAsPost } from "../lib/post";
import { remotionThemeStyle, type ThemeName } from "../lib/theme";
import type { PostDisplayOptions, QuotedPost, TwitterPostProps } from "../types/TwitterPost";
import { RemotionAvatar, RemotionImage, RemotionMedia } from "./RemotionMedia";
import "../app/globals.css";

export type TwitterMockupProps = {
  post: TwitterPostProps;
  options: PostDisplayOptions;
  theme: ThemeName;
};

function quoteMedia(quote: QuotedPost | undefined) {
  if (!quote) return undefined;
  if (quote.previewUrl) {
    return (
      <div className="overflow-hidden rounded-2xl">
        <RemotionImage src={quote.previewUrl} className="max-h-72 w-full object-cover" />
      </div>
    );
  }
  if (quote.mediaType === "image" || quote.mediaUrl) {
    return <RemotionMedia post={quoteAsPost(quote)} layout="card" />;
  }
  return undefined;
}

export function TwitterMockup({ post, options, theme }: TwitterMockupProps) {
  return (
    <AbsoluteFill style={remotionThemeStyle(theme)}>
      <div className="flex h-full w-full flex-col bg-twitter-bg text-twitter-text">
        <TwitterPost
          post={post}
          options={options}
          photo={post.avatarUrl ? <RemotionAvatar src={post.avatarUrl} name={post.name} /> : undefined}
          quotePhoto={
            post.quote?.avatarUrl ? (
              <RemotionAvatar
                src={post.quote.avatarUrl}
                name={post.quote.name}
                className="h-6 w-6 shrink-0 rounded-full object-cover"
              />
            ) : undefined
          }
          quoteMedia={quoteMedia(post.quote)}
        >
          <RemotionMedia post={post} />
        </TwitterPost>
      </div>
    </AbsoluteFill>
  );
}

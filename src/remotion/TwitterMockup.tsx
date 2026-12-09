import { AbsoluteFill } from "remotion";
import TwitterPost from "../components/Twitter/TwitterPost";
import { remotionThemeStyle, type ThemeName } from "../lib/theme";
import type { PostDisplayOptions, TwitterPostProps } from "../types/TwitterPost";
import { RemotionAvatar, RemotionMedia } from "./RemotionMedia";
import "../app/globals.css";

export type TwitterMockupProps = {
  post: TwitterPostProps;
  options: PostDisplayOptions;
  theme: ThemeName;
};

export function TwitterMockup({ post, options, theme }: TwitterMockupProps) {
  return (
    <AbsoluteFill style={remotionThemeStyle(theme)}>
      <div className="flex h-full w-full flex-col bg-twitter-bg text-twitter-text">
        <TwitterPost
          post={post}
          options={options}
          photo={post.avatarUrl ? <RemotionAvatar src={post.avatarUrl} name={post.name} /> : undefined}
        >
          <RemotionMedia post={post} />
        </TwitterPost>
      </div>
    </AbsoluteFill>
  );
}

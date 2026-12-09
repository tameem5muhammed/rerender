import type { ReactNode } from "react";
import { CheckBadgeIcon, UserIcon } from "@heroicons/react/24/solid";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import type { PostDisplayOptions, TwitterPostProps } from "@/types/TwitterPost";

export default function TwitterPostHeader({
  post,
  options,
  photo,
}: {
  post: Pick<TwitterPostProps, "name" | "username" | "isVerified" | "isFollowing">;
  options: Pick<PostDisplayOptions, "showProfilePhoto" | "showFollowButton">;
  photo?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {options.showProfilePhoto &&
        (photo ?? (
          <div className="flex h-12 w-12 shrink-0 items-end justify-center overflow-hidden rounded-full bg-[#333639]">
            <UserIcon className="h-11 w-11 translate-y-1.5 text-[#8b98a5]" />
          </div>
        ))}

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-0.5">
          <h3 className="truncate text-[15px] leading-5 font-bold text-twitter-text">{post.name || "Name"}</h3>
          {post.isVerified && <CheckBadgeIcon className="h-3.5 w-3.5 shrink-0 text-[#1d9bf0]" />}
        </div>
        <p className="truncate text-[13px] leading-4 text-twitter-muted">@{post.username || "username"}</p>
      </div>

      <div className="ml-2 flex shrink-0 items-center gap-2">
        {options.showFollowButton && (
          <div
            className={`inline-flex h-6.5 items-center justify-center rounded-full px-3.5 text-[15px] leading-none font-bold whitespace-nowrap ${
              post.isFollowing
                ? "border border-twitter-muted bg-transparent text-twitter-text"
                : "bg-twitter-follow text-twitter-on-follow"
            }`}
          >
            {post.isFollowing ? "Following" : "Follow"}
          </div>
        )}
        <div className="flex h-6.5 w-8 items-center justify-center text-twitter-muted">
          <EllipsisVerticalIcon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

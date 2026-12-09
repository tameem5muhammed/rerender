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
          <div className="flex h-12 w-12 shrink-0 items-end justify-center overflow-hidden rounded-full bg-twitter-border">
            <UserIcon className="h-11 w-11 translate-y-1.5 text-twitter-muted" />
          </div>
        ))}

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1">
          <h3 className="truncate text-[15px] font-bold text-twitter-text">{post.name || "Name"}</h3>
          {post.isVerified && <CheckBadgeIcon className="h-[18px] w-[18px] shrink-0 text-[#1D9BF0]" />}
        </div>
        <p className="truncate text-[15px] text-twitter-muted">@{post.username || "username"}</p>
      </div>

      <div className="ml-auto flex shrink-0 items-center">
        {options.showFollowButton && (
          <div
            className={`rounded-full border px-4 py-1.5 text-[15px] font-bold ${
              post.isFollowing
                ? "border-twitter-border bg-transparent text-twitter-text"
                : "border-transparent bg-twitter-text text-twitter-bg"
            }`}
          >
            {post.isFollowing ? "Following" : "Follow"}
          </div>
        )}
        <div className="p-1.5 text-twitter-muted">
          <EllipsisVerticalIcon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

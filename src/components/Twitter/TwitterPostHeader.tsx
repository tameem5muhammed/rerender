"use client";

import { useState } from "react";
import Image from "next/image";
import { Img, staticFile } from "remotion";
import { TwitterPostProps } from "../../types/TwitterPost";
import { UserIcon, CheckBadgeIcon } from "@heroicons/react/24/solid";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";

type HeaderProps = Pick<TwitterPostProps, "name" | "username" | "avatarUrl" | "isVerified"> & {
  showProfilePhoto: boolean;
  showFollowButton: boolean;
  isRemotion?: boolean;
};

export default function TwitterPostHeader({
  name,
  username,
  avatarUrl,
  isVerified,
  showProfilePhoto,
  showFollowButton,
  isRemotion
}: HeaderProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  const handleFollowClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFollowing(!isFollowing);
  };

  return (
    <div className="flex items-center space-x-3">
      
      {/* Conditionally render the Avatar Section */}
      {showProfilePhoto && (
        avatarUrl ? (
          isRemotion ? (
            <Img
              src={staticFile(avatarUrl.startsWith("/") ? avatarUrl.substring(1) : avatarUrl)}
              alt={name}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
          ) : (
            <Image
              src={avatarUrl}
              alt={name}
              width={48}
              height={48}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
          )
        ) : (
          <div className="w-12 h-12 rounded-full bg-twitter-border flex items-end justify-center overflow-hidden shrink-0">
            <UserIcon className="w-11 h-11 text-twitter-muted translate-y-1.5" />
          </div>
        )
      )}
      
      {/* Name and Username Section */}
      <div className="flex flex-col">
        <div className="flex items-center space-x-1">
          <h3 className="font-bold text-twitter-text text-[15px] hover:underline cursor-pointer whitespace-nowrap">{name}</h3>
          {isVerified && (
            <CheckBadgeIcon className="w-[18px] h-[18px] text-[#1D9BF0] shrink-0" />
          )}
        </div>
        <p className="text-twitter-muted text-[15px]">@{username}</p>
      </div>
      
      {/* Action Section */}
      <div className="ml-auto flex items-center space-x-0">
        
        {showFollowButton && (
          <button 
            onClick={handleFollowClick}
            className={`px-4 py-1.5 rounded-full font-bold text-[15px] transition-colors border ${
              isFollowing 
                ? "bg-transparent text-twitter-text border-twitter-border hover:bg-twitter-border"
                : "bg-twitter-text text-twitter-bg border-transparent hover:opacity-80"   
            }`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}
        
        <div 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          className="p-1.5 rounded-full hover:text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors cursor-pointer text-twitter-muted"
        >
          <EllipsisVerticalIcon className="w-5 h-5" />
        </div>
      </div>

    </div>
  );
}
import type { ComponentType } from "react";
import { imageUrls } from "@/lib/post";
import type { TwitterPostProps } from "@/types/TwitterPost";

export type PictureProps = {
  src: string;
  alt: string;
  className: string;
};

export type FilmProps = {
  src: string;
  poster?: string;
};

const cell = "relative h-full min-h-0 w-full overflow-hidden";
const cover = "h-full w-full object-cover";

export function MediaGrid({
  post,
  Picture,
  Film,
}: {
  post: TwitterPostProps;
  Picture: ComponentType<PictureProps>;
  Film: ComponentType<FilmProps>;
}) {
  if (post.mediaType === "video" && post.mediaUrl) {
    return (
      <div className="flex h-full min-h-0 flex-1 overflow-hidden rounded-2xl border border-twitter-border bg-black">
        <Film src={post.mediaUrl} />
      </div>
    );
  }

  if (post.mediaType !== "image") return null;

  const urls = imageUrls(post);
  if (urls.length === 0) return null;

  if (urls.length === 1) {
    return (
      <div className="relative h-full min-h-0 overflow-hidden rounded-2xl border border-twitter-border bg-black">
        <Picture src={urls[0]} alt="" className="h-full w-full object-contain" />
      </div>
    );
  }

  const frame = "grid h-full min-h-0 gap-0.5 overflow-hidden rounded-2xl border border-twitter-border bg-black";

  if (urls.length === 2) {
    return (
      <div className={`${frame} grid-cols-2`}>
        {urls.map((url, index) => (
          <div key={`${url}-${index}`} className={cell}>
            <Picture src={url} alt="" className={cover} />
          </div>
        ))}
      </div>
    );
  }

  if (urls.length === 3) {
    return (
      <div className={`${frame} grid-cols-2`}>
        <div className={cell}>
          <Picture src={urls[0]} alt="" className={cover} />
        </div>
        <div className="grid h-full min-h-0 grid-rows-2 gap-0.5">
          <div className={cell}>
            <Picture src={urls[1]} alt="" className={cover} />
          </div>
          <div className={cell}>
            <Picture src={urls[2]} alt="" className={cover} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${frame} grid-cols-2 grid-rows-2`}>
      {urls.slice(0, 4).map((url, index) => (
        <div key={`${url}-${index}`} className={cell}>
          <Picture src={url} alt="" className={cover} />
        </div>
      ))}
    </div>
  );
}

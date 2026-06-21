import { TwitterImageDisplay } from "./TwitterImageDisplay";
import { TwitterVideoPlayer } from "./TwitterVideoPlayer";

export default function TwitterPostMedia({
  type,
  url,
  urls,
  poster,
  isRemotion
}: {
  type: "video" | "image" | null;
  url?: string;
  urls?: string[];
  poster?: string;
  isRemotion?: boolean;
}) {
  if (!type) return null;

  // The wrapper is now purely a layout container.
  // We removed any potential border, bg, or rounded classes here
  // so they don't fight with the inner components.
  if (type === "video" && url) {
    return (
      <div className="w-full flex-1 min-h-0 flex flex-col overflow-hidden">
        <TwitterVideoPlayer 
          url={url} 
          poster={poster} 
          isRemotion={isRemotion} 
        />
      </div>
    );
  }

  if (type === "image") {
    const imageArray = urls || (url ? [url] : []);
    if (imageArray.length === 0) return null;

    return (
      <div className="w-full flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden">
        <TwitterImageDisplay 
          urls={imageArray} 
          isRemotion={isRemotion} 
        />
      </div>
    );
  }

  return null;
}